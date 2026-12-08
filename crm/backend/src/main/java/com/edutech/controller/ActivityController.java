package com.edutech.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.edutech.model.Activity;
import com.edutech.service.ActivityService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = "http://localhost:4200")
public class ActivityController {

    private final ActivityService service;

    public ActivityController(ActivityService service) { this.service = service; }

    @GetMapping
    public List<Activity> getAll(@RequestParam(required = false) Long leadId,
                                 @RequestParam(required = false) Boolean completed) {
        return service.getAll(leadId, completed);
    }

    @GetMapping("/{id}")
    public Activity getById(@PathVariable Long id) { return service.getById(id); }

    @PostMapping
    public ResponseEntity<Activity> create(@Valid @RequestBody Activity a) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(a));
    }

    @PutMapping("/{id}")
    public Activity update(@PathVariable Long id, @Valid @RequestBody Activity a) { return service.update(id, a); }

    /** PUT /api/activities/{id}/complete  body: {"outcome":"Interested, demo booked"} */
    @PutMapping("/{id}/complete")
    public Activity complete(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.complete(id, body.get("outcome"));
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Activity deleted successfully");
    }
}
