package com.edutech.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.edutech.model.Lead;
import com.edutech.service.LeadService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/leads")
@CrossOrigin(origins = "http://localhost:4200")
public class LeadController {

    private final LeadService service;

    public LeadController(LeadService service) { this.service = service; }

    @GetMapping
    public List<Lead> getAll(@RequestParam(required = false) Lead.Status status,
                             @RequestParam(required = false) String assignedTo) {
        return service.getAll(status, assignedTo);
    }

    @GetMapping("/{id}")
    public Lead getById(@PathVariable Long id) { return service.getById(id); }

    @PostMapping
    public ResponseEntity<Lead> create(@Valid @RequestBody Lead l) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(l));
    }

    @PutMapping("/{id}")
    public Lead update(@PathVariable Long id, @Valid @RequestBody Lead l) { return service.update(id, l); }

    /** PATCH /api/leads/{id}/status  body: {"status":"QUALIFIED"} */
    @PatchMapping("/{id}/status")
    public Lead changeStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.changeStatus(id, Lead.Status.valueOf(body.get("status")));
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Lead deleted successfully");
    }
}
