package com.lencer.eyecare.repo;

import com.lencer.eyecare.model.SpectacleOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SpectacleOrderRepository extends JpaRepository<SpectacleOrder, Long> {
    List<SpectacleOrder> findAllByOrderByCreatedAtDesc();
}
