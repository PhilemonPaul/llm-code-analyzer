package com.philo.codeanalyzer.service.llm;

import com.philo.codeanalyzer.dto.CodeRequest;
import com.philo.codeanalyzer.dto.ComplexityResponse;
import com.philo.codeanalyzer.dto.OllamaRequest;
import com.philo.codeanalyzer.dto.OllamaResponse;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import tools.jackson.databind.ObjectMapper;

@Service
public class ComplexityService {
    private final WebClient webClient=WebClient.create("http://localhost:11434");
    public ComplexityResponse analyze(CodeRequest request){
        //The prompt for ollama
        String prompt=buildPrompt(request);
        //Initializing Ollama
        OllamaRequest ollamaRequest =new OllamaRequest();
        ollamaRequest.setModel("llama3.2");
        ollamaRequest.setPrompt(prompt);
        ollamaRequest.setStream(false);

        OllamaResponse ollamaResponse=webClient.post()
                .uri("/api/generate")
                .bodyValue(ollamaRequest)
                .retrieve()
                .bodyToMono(OllamaResponse.class)
                .block();

        System.out.println("Ollama: "+ollamaResponse.getResponse());

        ObjectMapper mapper = new ObjectMapper();
        String rawResponse = ollamaResponse.getResponse();
        String cleanJson = extractJson(rawResponse);
        return mapper.readValue(cleanJson, ComplexityResponse.class);
    }
    // This is the function for the prompt to ollama
    private String buildPrompt(CodeRequest request){
        return String.format("""
                You are an expert code complexity analyzer.
                        Analyze the following %s code and provide:
                        - Time Complexity
                        - Space Complexity
                        - A brief explanation
                        -If the code is invalid provide nil in both the time complexity
                         and space complexity and provide the explanation that the give code
                         is invalid.
   
                        Code:
                        %s
                
                        Respond in ONLY this exact JSON format, no extra text:
                        {
                          "timeComplexity": "O(...)",
                          "spaceComplexity": "O(...)",
                          "explanation": "..."
                        }
                        Give the closing bracket properly.
                """,request.getLanguage(),request.getCode());
    }
    private String extractJson(String raw) {
        int start = raw.indexOf("{");
        if (start == -1) {
            throw new RuntimeException("No JSON found in Ollama response");
        }

        int end = raw.lastIndexOf("}");

        // If closing bracket is missing, add it
        if (end == -1 || end < start) {
            return raw.substring(start) + "}";
        }

        return raw.substring(start, end + 1);
    }
}
