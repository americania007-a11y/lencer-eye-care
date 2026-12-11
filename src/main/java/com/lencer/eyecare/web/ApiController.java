package com.lencer.eyecare.web;

import com.lencer.eyecare.model.*;
import com.lencer.eyecare.repo.*;
import com.lencer.eyecare.web.Requests.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Public POST endpoints for the website forms, and admin-only GET list endpoints
 * (GET /api/** needs the admin login, see SecurityConfig).
 */
@RestController
@RequestMapping("/api")
public class ApiController {

    static final Set<String> SLOTS = Set.of(
            "10:00 AM \u2013 12:00 PM",
            "12:00 PM \u2013 2:00 PM",
            "2:00 PM \u2013 4:00 PM",
            "4:00 PM \u2013 6:00 PM",
            "6:00 PM \u2013 8:00 PM");

    private final EyeTestBookingRepository bookings;
    private final SpectacleOrderRepository orders;
    private final ContactMessageRepository messages;
    private final UploadStorage storage;

    public ApiController(EyeTestBookingRepository bookings, SpectacleOrderRepository orders,
                         ContactMessageRepository messages, UploadStorage storage) {
        this.bookings = bookings;
        this.orders = orders;
        this.messages = messages;
        this.storage = storage;
    }

    // ---------- eye-test bookings ----------

    @PostMapping("/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createBooking(@Valid @RequestBody BookingRequest r) {
        if (!SLOTS.contains(r.timeSlot())) bad("timeSlot", "is not a valid slot");
        boolean home = "Home visit".equals(r.visitType());
        if (home) requireAddress(r.street(), r.area(), r.pincode(), r.city());

        EyeTestBooking b = new EyeTestBooking();
        b.setReference(ref("LET"));
        b.setName(r.name().trim());
        b.setMobile(r.mobile().trim());
        b.setAltMobile(blankToNull(r.altMobile()));
        b.setAge(r.age());
        b.setTestDate(r.date());
        b.setTimeSlot(r.timeSlot());
        b.setVisitType(r.visitType());
        if (home) {
            b.setStreet(r.street()); b.setArea(r.area()); b.setLandmark(blankToNull(r.landmark()));
            b.setPincode(r.pincode()); b.setCity(r.city());
            b.setLatitude(r.latitude()); b.setLongitude(r.longitude());
        }
        b.setWearsGlasses(r.wearsGlasses());
        bookings.save(b);
        return Map.of("id", b.getId(), "reference", b.getReference());
    }

    @GetMapping("/bookings")
    public List<EyeTestBooking> listBookings() {
        return bookings.findAllByOrderByCreatedAtDesc();
    }

    // ---------- spectacle orders (multipart: "order" JSON part + optional "prescription" file) ----------

    @PostMapping(value = "/orders", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createOrder(@Valid @RequestPart("order") OrderRequest r,
                                           @RequestPart(value = "prescription", required = false) MultipartFile file) {
        boolean delivery = "Home delivery".equals(r.deliveryMode());
        if (delivery) requireAddress(r.street(), r.area(), r.pincode(), r.city());

        SpectacleOrder o = new SpectacleOrder();
        o.setReference(ref("LEC"));
        o.setName(r.name().trim());
        o.setMobile(r.mobile().trim());
        o.setAltMobile(blankToNull(r.altMobile()));
        o.setEmail(r.email().trim());
        r.items().forEach(i -> o.getItems().add(new OrderItem(i.productName(), i.quantity())));
        o.setDeliveryMode(r.deliveryMode());
        if (delivery) {
            o.setStreet(r.street()); o.setArea(r.area()); o.setLandmark(blankToNull(r.landmark()));
            o.setPincode(r.pincode()); o.setCity(r.city());
            o.setLatitude(r.latitude()); o.setLongitude(r.longitude());
        }
        o.setPrescriptionOption(r.prescriptionOption());
        if (file != null && !file.isEmpty()) {
            o.setPrescriptionFile(storage.save(file));
            o.setPrescriptionOriginalName(file.getOriginalFilename());
        }
        o.setNotes(blankToNull(r.notes()));
        o.setPaymentMethod(r.paymentMethod()); // demo only, nothing is charged
        orders.save(o);
        return Map.of("id", o.getId(), "reference", o.getReference());
    }

    @GetMapping("/orders")
    public List<SpectacleOrder> listOrders() {
        return orders.findAllByOrderByCreatedAtDesc();
    }

    // ---------- contact messages ----------

    @PostMapping("/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createMessage(@Valid @RequestBody ContactRequest r) {
        ContactMessage m = new ContactMessage();
        m.setName(r.name().trim());
        m.setPhone(r.phone().trim());
        m.setMessage(r.message().trim());
        messages.save(m);
        return Map.of("id", m.getId());
    }

    @GetMapping("/messages")
    public List<ContactMessage> listMessages() {
        return messages.findAllByOrderByCreatedAtDesc();
    }

    // ---------- helpers ----------

    private static void requireAddress(String street, String area, String pincode, String city) {
        if (isBlank(street)) bad("street", "is required");
        if (isBlank(area)) bad("area", "is required");
        if (isBlank(pincode)) bad("pincode", "is required");
        if (isBlank(city)) bad("city", "is required");
    }

    private static void bad(String field, String msg) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " " + msg);
    }

    private static boolean isBlank(String s) { return s == null || s.isBlank(); }

    private static String blankToNull(String s) { return isBlank(s) ? null : s.trim(); }

    private static String ref(String prefix) {
        return prefix + "-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyMMdd"))
                + "-" + ThreadLocalRandom.current().nextInt(1000, 10000);
    }
}
