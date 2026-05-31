package com.philo.codeanalyzer.controller;

import com.philo.codeanalyzer.dto.CodeRequest;
import com.philo.codeanalyzer.dto.ComplexityResponse;
import com.philo.codeanalyzer.service.llm.ComplexityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

//Github Repo Link:https://github.com/PhilemonPaul/llm-code-analyzer.git
@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class ComplexityController {

    @Autowired
    private ComplexityService complexityService;

    @PostMapping("/analyze")
    public ComplexityResponse analyze(@RequestBody CodeRequest codeRequest) {
        return complexityService.analyze(codeRequest);
    }
}
