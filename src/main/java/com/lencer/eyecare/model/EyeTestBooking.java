package com.lencer.eyecare.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "eye_test_booking")
public class EyeTestBooking {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String reference;
    private String name;
    private String mobile;
    private String altMobile;
    private Integer age;
    private LocalDate testDate;
    private String timeSlot;
    /** "At shop" or "Home visit" */
    private String visitType;
    private String street;
    private String area;
    private String landmark;
    private String pincode;
    private String city;
    private Double latitude;
    private Double longitude;
    /** "Yes", "No" or "Contact lenses" */
    private String wearsGlasses;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getReference() { return reference; }
    public void setReference(String v) { reference = v; }
    public String getName() { return name; }
    public void setName(String v) { name = v; }
    public String getMobile() { return mobile; }
    public void setMobile(String v) { mobile = v; }
    public String getAltMobile() { return altMobile; }
    public void setAltMobile(String v) { altMobile = v; }
    public Integer getAge() { return age; }
    public void setAge(Integer v) { age = v; }
    public LocalDate getTestDate() { return testDate; }
    public void setTestDate(LocalDate v) { testDate = v; }
    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String v) { timeSlot = v; }
    public String getVisitType() { return visitType; }
    public void setVisitType(String v) { visitType = v; }
    public String getStreet() { return street; }
    public void setStreet(String v) { street = v; }
    public String getArea() { return area; }
    public void setArea(String v) { area = v; }
    public String getLandmark() { return landmark; }
    public void setLandmark(String v) { landmark = v; }
    public String getPincode() { return pincode; }
    public void setPincode(String v) { pincode = v; }
    public String getCity() { return city; }
    public void setCity(String v) { city = v; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double v) { latitude = v; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double v) { longitude = v; }
    public String getWearsGlasses() { return wearsGlasses; }
    public void setWearsGlasses(String v) { wearsGlasses = v; }
    public Instant getCreatedAt() { return createdAt; }

    /** One-line address for the admin page (not stored). */
    public String addressLine() {
        if (street == null) return "";
        StringBuilder s = new StringBuilder(street);
        for (String part : new String[] {area, landmark, city, pincode}) {
            if (part != null && !part.isBlank()) s.append(", ").append(part);
        }
        return s.toString();
    }
}
