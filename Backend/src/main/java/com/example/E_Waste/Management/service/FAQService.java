package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.entity.FAQ;
import com.example.E_Waste.Management.repository.FAQRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class FAQService {
    
    private final FAQRepository faqRepository;
    
    public List<FAQ> getAllActiveFAQs() {
        return faqRepository.findByActiveOrderByPriorityDescCreatedAtAsc(true);
    }
    
    public List<FAQ> getFAQsByCategory(String category) {
        return faqRepository.findByCategoryAndActiveOrderByPriorityDescCreatedAtAsc(category, true);
    }
    
    public List<FAQ> searchFAQs(String keyword) {
        return faqRepository.findByKeywordSearch(keyword);
    }
    
    public List<FAQ> searchFAQsByCategory(String category, String keyword) {
        return faqRepository.findByCategoryAndKeyword(category, keyword);
    }
    
    public List<String> getAllCategories() {
        return faqRepository.findAllActiveCategories();
    }
    
    public Optional<FAQ> getFAQById(Long id) {
        return faqRepository.findById(id);
    }
    
    @Transactional
    public FAQ createFAQ(FAQ faq) {
        return faqRepository.save(faq);
    }
    
    @Transactional
    public FAQ updateFAQ(Long id, FAQ updatedFAQ) {
        return faqRepository.findById(id)
            .map(faq -> {
                faq.setQuestion(updatedFAQ.getQuestion());
                faq.setAnswer(updatedFAQ.getAnswer());
                faq.setCategory(updatedFAQ.getCategory());
                faq.setKeywords(updatedFAQ.getKeywords());
                faq.setPriority(updatedFAQ.getPriority());
                faq.setActive(updatedFAQ.getActive());
                return faqRepository.save(faq);
            })
            .orElseThrow(() -> new RuntimeException("FAQ not found with id: " + id));
    }
    
    @Transactional
    public void deleteFAQ(Long id) {
        faqRepository.deleteById(id);
    }
    
    @Transactional
    public void initializeDefaultFAQs() {
        if (faqRepository.count() == 0) {
            createDefaultFAQs();
        }
    }
    
    private void createDefaultFAQs() {
        // Pickup Process FAQs
        FAQ pickupProcess1 = new FAQ();
        pickupProcess1.setQuestion("How does the pickup process work?");
        pickupProcess1.setAnswer("Our pickup process is simple: 1) Submit your e-waste request online, 2) Wait for admin approval, 3) Schedule a convenient pickup time, 4) Our pickup person will collect your items, 5) Receive confirmation of successful collection.");
        pickupProcess1.setCategory("Pickup Process");
        pickupProcess1.setKeywords(List.of("pickup", "process", "how", "work", "collection"));
        pickupProcess1.setPriority(10);
        faqRepository.save(pickupProcess1);
        
        FAQ pickupProcess2 = new FAQ();
        pickupProcess2.setQuestion("What are your pickup timings?");
        pickupProcess2.setAnswer("We offer flexible pickup timings: Morning (9 AM - 12 PM), Afternoon (12 PM - 4 PM), and Evening (4 PM - 7 PM). You can select your preferred time slot when scheduling your pickup.");
        pickupProcess2.setCategory("Pickup Process");
        pickupProcess2.setKeywords(List.of("timing", "time", "schedule", "when", "hours"));
        pickupProcess2.setPriority(9);
        faqRepository.save(pickupProcess2);
        
        // Accepted Devices FAQs
        FAQ devices1 = new FAQ();
        devices1.setQuestion("What types of devices do you accept?");
        devices1.setAnswer("We accept a wide range of electronic devices including smartphones, tablets, laptops, desktop computers, monitors, keyboards, mice, printers, televisions, and other electronic accessories. If you're unsure about a specific device, feel free to ask!");
        devices1.setCategory("Accepted Devices");
        devices1.setKeywords(List.of("devices", "accept", "types", "electronics", "what"));
        devices1.setPriority(10);
        faqRepository.save(devices1);
        
        FAQ devices2 = new FAQ();
        devices2.setQuestion("Do you accept broken or damaged devices?");
        devices2.setAnswer("Yes! We accept devices in any condition - working, damaged, or completely broken. Our recycling process can handle all types of electronic waste regardless of their condition.");
        devices2.setCategory("Accepted Devices");
        devices2.setKeywords(List.of("broken", "damaged", "condition", "working", "accept"));
        devices2.setPriority(8);
        faqRepository.save(devices2);
        
        // Data Security FAQs
        FAQ security1 = new FAQ();
        security1.setQuestion("How do you handle data security and privacy?");
        security1.setAnswer("We take data security very seriously. We offer professional data wiping services to ensure all personal information is completely removed from your devices. You can request this service when submitting your e-waste request.");
        security1.setCategory("Data Security");
        security1.setKeywords(List.of("data", "security", "privacy", "wipe", "personal", "information"));
        security1.setPriority(9);
        faqRepository.save(security1);
        
        FAQ security2 = new FAQ();
        security2.setQuestion("Should I remove my data before pickup?");
        security2.setAnswer("While we recommend backing up important data and performing a factory reset, our professional data wiping service ensures complete data destruction. If you're unable to remove data yourself, simply request our data wiping service.");
        security2.setCategory("Data Security");
        security2.setKeywords(List.of("remove", "data", "before", "factory", "reset", "backup"));
        security2.setPriority(7);
        faqRepository.save(security2);
        
        // General FAQs
        FAQ general1 = new FAQ();
        general1.setQuestion("Is there any cost for e-waste pickup?");
        general1.setAnswer("Our basic e-waste pickup service is completely free! We may charge a small fee for additional services like data wiping or special handling of certain items. Any applicable fees will be clearly communicated before scheduling.");
        general1.setCategory("General");
        general1.setKeywords(List.of("cost", "free", "charge", "fee", "price", "money"));
        general1.setPriority(8);
        faqRepository.save(general1);
        
        FAQ general2 = new FAQ();
        general2.setQuestion("How can I track my request status?");
        general2.setAnswer("You can easily track your request status by logging into your account and visiting the 'My Requests' page. You'll see real-time updates as your request moves through different stages: Pending → Approved → Scheduled → In Progress → Completed.");
        general2.setCategory("General");
        general2.setKeywords(List.of("track", "status", "request", "progress", "updates"));
        general2.setPriority(9);
        faqRepository.save(general2);
        
        FAQ general3 = new FAQ();
        general3.setQuestion("What happens to my e-waste after pickup?");
        general3.setAnswer("After pickup, your e-waste goes through our certified recycling process. Valuable materials are recovered and reused, while hazardous components are safely disposed of according to environmental regulations. We ensure responsible recycling that protects the environment.");
        general3.setCategory("General");
        general3.setKeywords(List.of("happens", "after", "recycling", "process", "environment", "disposal"));
        general3.setPriority(6);
        faqRepository.save(general3);
    }
}
