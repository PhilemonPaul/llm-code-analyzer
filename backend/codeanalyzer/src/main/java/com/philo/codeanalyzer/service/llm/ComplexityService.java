package com.philo.codeanalyzer.service.llm;

import com.philo.codeanalyzer.dto.CodeRequest;
import com.philo.codeanalyzer.dto.ComplexityResponse;
import org.springframework.stereotype.Service;
@Service
public class ComplexityService {
    // Here this function is used
    public ComplexityResponse analyze(CodeRequest request){
        ComplexityResponse response = new ComplexityResponse();
        response.setTimeComplexity("O(N)");
        response.setSpaceComplexity("O(1)");
        response.setExplanation("This is a default for loop");
        return response;
    }
    // This is the function for the prompt to ollama
    private String buildPrompt(CodeRequest request){
        return String.format("""
                You are an expert code complexity analyzer.
                        Analyze the following %s code and provide:
                        - Time Complexity
                        - Space Complexity
                        - A brief explanation
   
                        Code:
                        %s
                
                        Respond in ONLY this exact JSON format, no extra text:
                        {
                          "timeComplexity": "O(...)",
                          "spaceComplexity": "O(...)",
                          "explanation": "..."
                        }
                """,request.getLanguage(),request.getCode());
    }
}
