package com.lencer.eyecare.web;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/** Used in the admin template as ${@fmt.time(x)}. */
@Component("fmt")
public class Fmt {
    private final DateTimeFormatter f;

    public Fmt(@Value("${lencer.timezone:Asia/Kolkata}") String zone) {
        this.f = DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm").withZone(ZoneId.of(zone));
    }

    public String time(Instant i) {
        return i == null ? "" : f.format(i);
    }
}
