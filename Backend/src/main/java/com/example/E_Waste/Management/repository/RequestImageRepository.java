package com.example.E_Waste.Management.repository;

import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.RequestImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface RequestImageRepository extends JpaRepository<RequestImage, Long> {
    
    @Query("SELECT ri FROM RequestImage ri WHERE ri.eWasteRequest = :eWasteRequest ORDER BY ri.createdAt ASC")
    List<RequestImage> findByEWasteRequestOrderByCreatedAtAsc(@Param("eWasteRequest") EWasteRequest eWasteRequest);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM RequestImage ri WHERE ri.eWasteRequest = :eWasteRequest")
    void deleteByEWasteRequest(@Param("eWasteRequest") EWasteRequest eWasteRequest);
}