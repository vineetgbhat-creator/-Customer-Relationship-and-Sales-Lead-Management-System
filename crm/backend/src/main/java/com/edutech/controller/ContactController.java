package com.edutech.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.edutech.model.Contact;
import com.edutech.service.ContactService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/contacts")
@CrossOrigin(origins = "http://localhost:4200")
public class ContactController {

    private final ContactService service;

    public ContactController(ContactService service) { this.service = service; }

    @GetMapping
    public List<Contact> getAll(@RequestParam(required = false) String q,
                                @RequestParam(required = false) Long companyId) {
        return service.getAll(q, companyId);
    }

    @GetMapping("/{id}")
    public Contact getById(@PathVariable Long id) { return service.getById(id); }

    @PostMapping
    public ResponseEntity<Contact> create(@Valid @RequestBody Contact c) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(c));
    }

    @PutMapping("/{id}")
    public Contact update(@PathVariable Long id, @Valid @RequestBody Contact c) { return service.update(id, c); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Contact deleted successfully");
    }
}
