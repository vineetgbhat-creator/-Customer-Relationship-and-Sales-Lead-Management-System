package com.edutech.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.edutech.model.Company;
import com.edutech.service.CompanyService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/companies")
@CrossOrigin(origins = "http://localhost:4200")
public class CompanyController {

    private final CompanyService service;

    public CompanyController(CompanyService service) { this.service = service; }

    @GetMapping
    public List<Company> getAll(@RequestParam(required = false) String q) { return service.getAll(q); }

    @GetMapping("/{id}")
    public Company getById(@PathVariable Long id) { return service.getById(id); }

    @PostMapping
    public ResponseEntity<Company> create(@Valid @RequestBody Company c) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(c));
    }

    @PutMapping("/{id}")
    public Company update(@PathVariable Long id, @Valid @RequestBody Company c) { return service.update(id, c); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Company deleted successfully");
    }
}
