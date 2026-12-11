package com.lencer.eyecare.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

/** JSON request bodies for the public forms. */
public final class Requests {
    private Requests() {}

    static final String PHONE = "[0-9 +]{10,14}";
    static final String PHONE_MSG = "must be a 10-digit mobile number";

    public record BookingRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Pattern(regexp = PHONE, message = PHONE_MSG) String mobile,
            @Pattern(regexp = "^$|" + PHONE, message = PHONE_MSG) String altMobile,
            @NotNull @Min(1) @Max(110) Integer age,
            @NotNull @FutureOrPresent LocalDate date,
            @NotBlank String timeSlot,
            @NotBlank @Pattern(regexp = "At shop|Home visit") String visitType,
            @Size(max = 200) String street,
            @Size(max = 200) String area,
            @Size(max = 200) String landmark,
            @Pattern(regexp = "^$|[0-9]{6}", message = "must be a 6-digit pincode") String pincode,
            @Size(max = 100) String city,
            @DecimalMin("-90") @DecimalMax("90") Double latitude,
            @DecimalMin("-180") @DecimalMax("180") Double longitude,
            @NotBlank @Pattern(regexp = "Yes|No|Contact lenses") String wearsGlasses) {}

    public record ItemRequest(
            @NotBlank @Size(max = 100) String productName,
            @Min(1) @Max(20) int quantity) {}

    public record OrderRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Pattern(regexp = PHONE, message = PHONE_MSG) String mobile,
            @Pattern(regexp = "^$|" + PHONE, message = PHONE_MSG) String altMobile,
            @NotBlank @Email String email,
            @NotEmpty @Size(max = 30) List<@Valid ItemRequest> items,
            @NotBlank @Pattern(regexp = "Home delivery|Pickup from shop") String deliveryMode,
            @Size(max = 200) String street,
            @Size(max = 200) String area,
            @Size(max = 200) String landmark,
            @Pattern(regexp = "^$|[0-9]{6}", message = "must be a 6-digit pincode") String pincode,
            @Size(max = 100) String city,
            @DecimalMin("-90") @DecimalMax("90") Double latitude,
            @DecimalMin("-180") @DecimalMax("180") Double longitude,
            @NotBlank @Pattern(regexp = "Upload prescription|Test at shop") String prescriptionOption,
            @Size(max = 2000) String notes,
            @NotBlank @Pattern(regexp = "UPI|Card|Cash on delivery") String paymentMethod) {}

    public record ContactRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Pattern(regexp = PHONE, message = PHONE_MSG) String phone,
            @NotBlank @Size(max = 2000) String message) {}
}
