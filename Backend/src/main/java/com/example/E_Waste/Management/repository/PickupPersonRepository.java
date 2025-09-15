package com.example.E_Waste.Management.repository;

import com.example.E_Waste.Management.entity.PickupPerson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PickupPersonRepository extends JpaRepository<PickupPerson, Long> {
    
    Optional<PickupPerson> findByEmail(String email);
    
    Optional<PickupPerson> findByEmployeeId(String employeeId);
    
    boolean existsByEmail(String email);
    
    boolean existsByEmployeeId(String employeeId);
    
    List<PickupPerson> findByStatus(PickupPerson.PickupPersonStatus status);
    
    @Query("SELECT p FROM PickupPerson p WHERE " +
           "(:status IS NULL OR p.status = :status) AND " +
           "(:search IS NULL OR :search = '' OR " +
           "LOWER(p.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.employeeId) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<PickupPerson> findByStatusAndSearch(@Param("status") PickupPerson.PickupPersonStatus status, 
                                           @Param("search") String search);
    
    @Query("SELECT COUNT(p) FROM PickupPerson p WHERE p.status = :status")
    long countByStatus(@Param("status") PickupPerson.PickupPersonStatus status);
}
