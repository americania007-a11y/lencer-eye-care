package com.lencer.eyecare.repo;

import com.lencer.eyecare.model.EyeTestBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EyeTestBookingRepository extends JpaRepository<EyeTestBooking, Long> {
    List<EyeTestBooking> findAllByOrderByCreatedAtDesc();
}
