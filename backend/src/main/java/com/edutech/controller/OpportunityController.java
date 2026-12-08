package com.edutech.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.edutech.model.Opportunity;
import com.edutech.service.OpportunityService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/opportunities")
@CrossOrigin(origins = "http://localhost:4200")
public class OpportunityController {

    private final OpportunityService service;

    public OpportunityController(OpportunityService service) { this.service = service; }

    @GetMapping
    public List<Opportunity> getAll(
            @RequestParam(required = false) Opportunity.Stage stage,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate closeFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate closeTo) {
        return service.getAll(stage, closeFrom, closeTo);
    }

    @GetMapping("/{id}")
    public Opportunity getById(@PathVariable Long id) { return service.getById(id); }

    @PostMapping
    public ResponseEntity<Opportunity> create(@Valid @RequestBody Opportunity o) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(o));
    }

    @PutMapping("/{id}")
    public Opportunity update(@PathVariable Long id, @Valid @RequestBody Opportunity o) { return service.update(id, o); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Opportunity deleted successfully");
    }
}
