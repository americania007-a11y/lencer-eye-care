package com.lencer.eyecare.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "spectacle_order")
public class SpectacleOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String reference;
    private String name;
    private String mobile;
    private String altMobile;
    private String email;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "spectacle_order_item", joinColumns = @JoinColumn(name = "order_id"))
    private List<OrderItem> items = new ArrayList<>();

    /** "Home delivery" or "Pickup from shop" */
    private String deliveryMode;
    private String street;
    private String area;
    private String landmark;
    private String pincode;
    private String city;
    private Double latitude;
    private Double longitude;
    /** "Upload prescription" or "Test at shop" */
    private String prescriptionOption;
    /** Stored file name inside the upload folder, if one was uploaded */
    private String prescriptionFile;
    private String prescriptionOriginalName;
    @Column(length = 2000)
    private String notes;
    /** "UPI", "Card" or "Cash on delivery". Demo only: no payment is taken and no card data is stored. */
    private String paymentMethod;
    private String paymentStatus = "DEMO - not paid";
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
    public String getEmail() { return email; }
    public void setEmail(String v) { email = v; }
    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> v) { items = v; }
    public String getDeliveryMode() { return deliveryMode; }
    public void setDeliveryMode(String v) { deliveryMode = v; }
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
    public String getPrescriptionOption() { return prescriptionOption; }
    public void setPrescriptionOption(String v) { prescriptionOption = v; }
    public String getPrescriptionFile() { return prescriptionFile; }
    public void setPrescriptionFile(String v) { prescriptionFile = v; }
    public String getPrescriptionOriginalName() { return prescriptionOriginalName; }
    public void setPrescriptionOriginalName(String v) { prescriptionOriginalName = v; }
    public String getNotes() { return notes; }
    public void setNotes(String v) { notes = v; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String v) { paymentMethod = v; }
    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String v) { paymentStatus = v; }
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
