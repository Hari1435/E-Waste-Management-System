package com.example.E_Waste.Management.repository;

import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EWasteRequestRepository extends JpaRepository<EWasteRequest, Long>, JpaSpecificationExecutor<EWasteRequest> {
    
    List<EWasteRequest> findByUserOrderByCreatedAtDesc(User user);
    
    Page<EWasteRequest> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    
    List<EWasteRequest> findByStatusOrderByCreatedAtDesc(EWasteRequest.RequestStatus status);
    
    Page<EWasteRequest> findByStatusOrderByCreatedAtDesc(EWasteRequest.RequestStatus status, Pageable pageable);
    
    List<EWasteRequest> findAllByOrderByCreatedAtDesc();
    
    Page<EWasteRequest> findAllByOrderByCreatedAtDesc(Pageable pageable);
    
    @Query("SELECT COUNT(r) FROM EWasteRequest r WHERE r.user = :user")
    long countByUser(@Param("user") User user);
    
    @Query("SELECT COUNT(r) FROM EWasteRequest r WHERE r.user = :user AND r.status = :status")
    long countByUserAndStatus(@Param("user") User user, @Param("status") EWasteRequest.RequestStatus status);
    
    @Query("SELECT COUNT(r) FROM EWasteRequest r WHERE r.status = :status")
    long countByStatus(@Param("status") EWasteRequest.RequestStatus status);
    
    @Query("SELECT r FROM EWasteRequest r WHERE r.createdAt BETWEEN :startDate AND :endDate ORDER BY r.createdAt DESC")
    List<EWasteRequest> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT r FROM EWasteRequest r WHERE r.user = :user AND r.createdAt BETWEEN :startDate AND :endDate ORDER BY r.createdAt DESC")
    List<EWasteRequest> findByUserAndCreatedAtBetween(@Param("user") User user, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    List<EWasteRequest> findByPickupPersonnelContainingIgnoreCaseOrderByScheduledDateAsc(String pickupPersonnel);
    
    List<EWasteRequest> findByPickupPersonEmailOrderByScheduledDateAsc(String pickupPersonEmail);
    
    // Custom query to avoid selecting missing columns until migration runs
    @Query("SELECT r FROM EWasteRequest r WHERE r.pickupPersonEmail = :pickupPersonEmail ORDER BY r.scheduledDate ASC")
    List<EWasteRequest> findByPickupPersonEmailWithCustomQuery(@Param("pickupPersonEmail") String pickupPersonEmail);
    
    List<EWasteRequest> findByUserIdOrderByCreatedAtDesc(Long userId);
}