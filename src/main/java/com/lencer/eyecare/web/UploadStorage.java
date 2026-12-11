package com.lencer.eyecare.web;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/** Saves prescription uploads to the folder set by lencer.upload-dir (default ./uploads). */
@Component
public class UploadStorage {
    private static final Set<String> EXT = Set.of("jpg", "jpeg", "png", "webp", "heic", "pdf");
    private final Path dir;

    public UploadStorage(@Value("${lencer.upload-dir:./uploads}") String dir) throws IOException {
        this.dir = Paths.get(dir).toAbsolutePath().normalize();
        Files.createDirectories(this.dir);
    }

    public String save(MultipartFile file) {
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        int dot = original.lastIndexOf('.');
        String ext = dot >= 0 ? original.substring(dot + 1).toLowerCase(Locale.ROOT) : "";
        if (!EXT.contains(ext)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "prescription must be an image or PDF");
        }
        String stored = UUID.randomUUID() + "." + ext;
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, dir.resolve(stored), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "could not save prescription");
        }
        return stored;
    }

    /** Resolves a stored name safely (no path traversal). */
    public Path resolve(String stored) {
        Path p = dir.resolve(stored).normalize();
        if (!p.startsWith(dir) || !Files.isRegularFile(p)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return p;
    }
}
