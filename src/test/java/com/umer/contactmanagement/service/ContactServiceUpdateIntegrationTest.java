
package com.umer.contactmanagement.service;

import com.umer.contactmanagement.dto.ContactEmailRequest;
import com.umer.contactmanagement.dto.ContactPhoneRequest;
import com.umer.contactmanagement.dto.UpdateContactRequest;
import com.umer.contactmanagement.entity.Contact;
import com.umer.contactmanagement.entity.ContactEmail;
import com.umer.contactmanagement.entity.ContactPhone;
import com.umer.contactmanagement.entity.User;
import com.umer.contactmanagement.repository.ContactEmailRepository;
import com.umer.contactmanagement.repository.ContactPhoneRepository;
import com.umer.contactmanagement.repository.ContactRepository;
import com.umer.contactmanagement.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class ContactServiceUpdateIntegrationTest {

    @Autowired
    private ContactService contactService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private ContactEmailRepository emailRepository;

    @Autowired
    private ContactPhoneRepository phoneRepository;

    @BeforeEach
    void cleanDatabase() {
        emailRepository.deleteAll();
        phoneRepository.deleteAll();
        contactRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void updateContactRetainsExistingChildrenAndInsertsNewOnes() {
        User user = createUser();
        Contact contact = createContact(user);

        ContactEmail existingEmail = createEmail(contact, "Work", "old@example.com");
        ContactPhone existingPhone = createPhone(contact, "Mobile", "1111111111");

        ContactEmailRequest updatedEmail = emailRequest(existingEmail.getId(), "Personal", "updated@example.com");

        ContactEmailRequest newEmail = emailRequest(null, "Work", "new@example.com");

        ContactPhoneRequest updatedPhone = phoneRequest(existingPhone.getId(), "Home", "2222222222");

        ContactPhoneRequest newPhone = phoneRequest(null, "Office", "3333333333");

        UpdateContactRequest request = updateRequest(
                List.of(updatedEmail, newEmail),
                List.of(updatedPhone, newPhone));

        contactService.updateContact(contact.getId(), user.getId(), request);

        List<ContactEmail> emails = emailRepository.findAllByContact_Id(contact.getId());

        List<ContactPhone> phones = phoneRepository.findAllByContact_Id(contact.getId());

        assertEquals(2, emails.size());
        assertEquals(2, phones.size());

        assertTrue(emails.stream().anyMatch(email -> email.getId().equals(existingEmail.getId())
                && email.getEmailAddress().equals("updated@example.com")
                && email.getLabel().equals("Personal")));

        assertTrue(emails.stream().anyMatch(email -> email.getEmailAddress().equals("new@example.com")));

        assertTrue(phones.stream().anyMatch(phone -> phone.getId().equals(existingPhone.getId())
                && phone.getPhoneNumber().equals("2222222222")
                && phone.getLabel().equals("Home")));

        assertTrue(phones.stream().anyMatch(phone -> phone.getPhoneNumber().equals("3333333333")));
    }

    @Test
    void updateContactDeletesOmittedChildren() {
        User user = createUser();
        Contact contact = createContact(user);

        ContactEmail retainedEmail = createEmail(contact, "Work", "keep@example.com");
        createEmail(contact, "Personal", "remove@example.com");

        ContactPhone retainedPhone = createPhone(contact, "Mobile", "1111111111");
        createPhone(contact, "Home", "2222222222");

        UpdateContactRequest request = updateRequest(
                List.of(emailRequest(
                        retainedEmail.getId(), "Work", "keep@example.com")),
                List.of(phoneRequest(
                        retainedPhone.getId(), "Mobile", "1111111111")));

        contactService.updateContact(contact.getId(), user.getId(), request);

        List<ContactEmail> emails = emailRepository.findAllByContact_Id(contact.getId());

        List<ContactPhone> phones = phoneRepository.findAllByContact_Id(contact.getId());

        assertEquals(1, emails.size());
        assertEquals(retainedEmail.getId(), emails.get(0).getId());

        assertEquals(1, phones.size());
        assertEquals(retainedPhone.getId(), phones.get(0).getId());
    }

    @Test
    void updateContactPreservesChildrenWhenListsAreNull() {
        User user = createUser();
        Contact contact = createContact(user);

        ContactEmail email = createEmail(contact, "Work", "keep@example.com");
        ContactPhone phone = createPhone(contact, "Mobile", "1111111111");

        UpdateContactRequest request = updateRequest(null, null);

        contactService.updateContact(contact.getId(), user.getId(), request);

        List<ContactEmail> emails = emailRepository.findAllByContact_Id(contact.getId());

        List<ContactPhone> phones = phoneRepository.findAllByContact_Id(contact.getId());

        assertEquals(1, emails.size());
        assertEquals(email.getId(), emails.get(0).getId());

        assertEquals(1, phones.size());
        assertEquals(phone.getId(), phones.get(0).getId());
    }

    @Test
    void updateContactRollsBackWhenEmailIdBelongsToAnotherContact() {
        User user = createUser();
        Contact contact = createContact(user);
        Contact anotherContact = createContact(user);

        ContactEmail originalEmail = createEmail(contact, "Work", "original@example.com");

        ContactEmail foreignEmail = createEmail(anotherContact, "Work", "foreign@example.com");

        UpdateContactRequest request = updateRequest(
                List.of(emailRequest(
                        foreignEmail.getId(), "Work", "foreign@example.com")),
                List.of());

        assertThrows(IllegalArgumentException.class,
                () -> contactService.updateContact(contact.getId(), user.getId(), request));

        List<ContactEmail> emails = emailRepository.findAllByContact_Id(contact.getId());

        assertEquals(1, emails.size());
        assertEquals(originalEmail.getId(), emails.get(0).getId());
        assertEquals("original@example.com", emails.get(0).getEmailAddress());
    }

    @Test
    void updateContactRollsBackWhenPhoneIdBelongsToAnotherContact() {
        User user = createUser();
        Contact contact = createContact(user);
        Contact anotherContact = createContact(user);

        ContactEmail originalEmail = createEmail(contact, "Work", "original@example.com");

        ContactPhone originalPhone = createPhone(contact, "Mobile", "1111111111");

        ContactPhone foreignPhone = createPhone(anotherContact, "Home", "9999999999");

        UpdateContactRequest request = updateRequest(
                List.of(),
                List.of(phoneRequest(
                        foreignPhone.getId(), "Home", "9999999999")));

        assertThrows(IllegalArgumentException.class,
                () -> contactService.updateContact(contact.getId(), user.getId(), request));

        List<ContactEmail> emails = emailRepository.findAllByContact_Id(contact.getId());

        List<ContactPhone> phones = phoneRepository.findAllByContact_Id(contact.getId());

        assertEquals(1, emails.size());
        assertEquals(originalEmail.getId(), emails.get(0).getId());

        assertEquals(1, phones.size());
        assertEquals(originalPhone.getId(), phones.get(0).getId());
    }

    private User createUser() {
        User user = new User();
        user.setFullName("Integration Test User");
        user.setLoginIdentifier("integration@example.com");
        user.setIdentifierType("EMAIL");
        user.setPassword("encoded-password");

        return userRepository.saveAndFlush(user);
    }

    private Contact createContact(User user) {
        Contact contact = new Contact();
        contact.setFirstName("Test");
        contact.setLastName("Contact");
        contact.setTitle("Developer");
        contact.setUser(user);

        return contactRepository.saveAndFlush(contact);
    }

    private ContactEmail createEmail(
            Contact contact, String label, String address) {

        ContactEmail email = new ContactEmail();
        email.setContact(contact);
        email.setLabel(label);
        email.setEmailAddress(address);

        return emailRepository.saveAndFlush(email);
    }

    private ContactPhone createPhone(
            Contact contact, String label, String number) {

        ContactPhone phone = new ContactPhone();
        phone.setContact(contact);
        phone.setLabel(label);
        phone.setPhoneNumber(number);

        return phoneRepository.saveAndFlush(phone);
    }

    private UpdateContactRequest updateRequest(
            List<ContactEmailRequest> emails,
            List<ContactPhoneRequest> phones) {

        UpdateContactRequest request = new UpdateContactRequest();
        request.setFirstName("Updated");
        request.setLastName("Contact");
        request.setTitle("Senior Developer");
        request.setEmails(emails);
        request.setPhones(phones);

        return request;
    }

    private ContactEmailRequest emailRequest(
            Long id, String label, String address) {

        ContactEmailRequest request = new ContactEmailRequest();
        request.setId(id);
        request.setLabel(label);
        request.setEmailAddress(address);

        return request;
    }

    private ContactPhoneRequest phoneRequest(
            Long id, String label, String number) {

        ContactPhoneRequest request = new ContactPhoneRequest();
        request.setId(id);
        request.setLabel(label);
        request.setPhoneNumber(number);

        return request;
    }
}
