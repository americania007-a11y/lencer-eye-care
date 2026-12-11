package com.lencer.eyecare.web;

import com.lencer.eyecare.repo.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.nio.file.Path;

/** /admin dashboard (login required, see SecurityConfig). */
@Controller
public class AdminController {
    private final EyeTestBookingRepository bookings;
    private final SpectacleOrderRepository orders;
    private final ContactMessageRepository messages;
    private final UploadStorage storage;

    public AdminController(EyeTestBookingRepository bookings, SpectacleOrderRepository orders,
                           ContactMessageRepository messages, UploadStorage storage) {
        this.bookings = bookings;
        this.orders = orders;
        this.messages = messages;
        this.storage = storage;
    }

    @Value("${lencer.admin.password}")
    private String adminPassword;

    @GetMapping("/admin")
    public String dashboard(Model model) {
        model.addAttribute("defaultPassword", "change-me-now".equals(adminPassword));
        model.addAttribute("bookings", bookings.findAllByOrderByCreatedAtDesc());
        model.addAttribute("orders", orders.findAllByOrderByCreatedAtDesc());
        model.addAttribute("messages", messages.findAllByOrderByCreatedAtDesc());
        return "admin";
    }

    @GetMapping("/admin/uploads/{name:.+}")
    public ResponseEntity<Resource> prescription(@PathVariable String name) {
        Path p = storage.resolve(name);
        MediaType type = MediaTypeFactory.getMediaType(p.getFileName().toString())
                .orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + p.getFileName() + "\"")
                .body(new FileSystemResource(p));
    }
}
