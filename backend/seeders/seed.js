import bcrypt from 'bcryptjs';
import sequelize from '../config/database.js';
import { User, Organization, Branch, Service, Queue, Ticket, Appointment, Payment, Notification, Review } from '../models/index.js';

const seedPassword = '123456';
const findOrCreate = async (Model, where, values) => (await Model.findOne({ where })) || Model.create(values);

const ensureSeedUser = async (values, password) => {
  const user = await User.scope('withPassword').findOne({ where: { email: values.email } });
  if (!user) return User.create({ ...values, password });

  const updates = { name: values.name, phone: values.phone, role: values.role, branchId: values.branchId };
  if (!(await bcrypt.compare(seedPassword, user.password))) updates.password = password;
  await user.update(updates);
  return user;
};

const seed = async () => {
  try {
    console.log('Connecting to QueueLess database...');
    await sequelize.authenticate();
    await sequelize.sync();
    const password = await bcrypt.hash(seedPassword, 10);
    const organizations = {};
    for (const [key, name, description] of [
      ['tunis', 'Tunis Medical Center', 'A multidisciplinary medical center serving patients in central Tunis.'],
      ['carthage', 'Carthage Health Clinic', 'A modern specialist clinic located in the Carthage area.'],
      ['sfax', 'Sfax Medical Center', 'A trusted healthcare center offering consultations and laboratory services.'],
      ['sousse', 'Sousse Care Clinic', 'A patient-focused clinic for families and visitors in Sousse.'],
      ['ariana', 'Ariana Health Center', 'A local health center providing accessible medical care in Ariana.']
    ]) organizations[key] = await findOrCreate(Organization, { name }, { name, description, logo: null });

    const branches = {};
    for (const [key, org, name, address] of [
      ['tunis-downtown', 'tunis', 'Tunis Downtown Branch', '12 Habib Bourguiba Avenue, Tunis'], ['menzah', 'tunis', 'El Menzah Branch', '34 Liberty Avenue, El Menzah, Ariana'],
      ['carthage', 'carthage', 'Carthage Branch', '15 Lake Turkana Street, Les Berges du Lac, Tunis'], ['sfax-center', 'sfax', 'Sfax Center Branch', '67 Gremda Road, Sfax'],
      ['sakiet', 'sfax', 'Sakiet Ezzit Branch', '8 Tunis Road, Sakiet Ezzit, Sfax'], ['sousse', 'sousse', 'Sousse Branch', '21 Hedi Chaker Avenue, Sousse'],
      ['hammam', 'sousse', 'Hammam Sousse Branch', '10 Beach Road, Hammam Sousse'], ['ariana', 'ariana', 'Ariana Branch', '8 Orange Tree Street, Ariana'],
      ['soukra', 'ariana', 'La Soukra Branch', '42 Park Avenue, La Soukra, Ariana']
    ]) {
      const organizationId = organizations[org].id;
      branches[key] = await findOrCreate(Branch, { name, organizationId }, { name, address, organizationId, workingHours: '08:00 - 18:00' });
    }

    const users = {};
    for (const [name, email, phone, role, branch] of [
      ['Ahmed Ben Salah', 'admin@queueless.tn', '20123456', 'ADMIN'], ['Mariem Trabelsi', 'mariem.trabelsi@queueless.tn', '22123456', 'ADMIN'], ['Yassine Ben Amor', 'yassine.benamor@queueless.tn', '23123456', 'ADMIN'],
      ['Ines Gharbi', 'ines.gharbi@queueless.tn', '25123456', 'STAFF', 'tunis-downtown'], ['Mohamed Kammoun', 'mohamed.kammoun@queueless.tn', '55123456', 'STAFF', 'menzah'], ['Amira Jaziri', 'amira.jaziri@queueless.tn', '98123456', 'STAFF', 'carthage'],
      ['Firas Chaabane', 'firas.chaabane@queueless.tn', '20134567', 'STAFF', 'sfax-center'], ['Asma Dridi', 'asma.dridi@queueless.tn', '22134567', 'STAFF', 'sakiet'], ['Sarah Mejri', 'sarah.mejri@queueless.tn', '23134567', 'STAFF', 'sousse'],
      ['Rayen Mansouri', 'rayen.mansouri@queueless.tn', '25134567', 'STAFF', 'hammam'], ['Nour Ben Salem', 'nour.bensalem@queueless.tn', '55134567', 'STAFF', 'ariana'], ['Malek Dridi', 'malek.dridi@queueless.tn', '98134567', 'STAFF', 'soukra'],
      ['Salma Ben Youssef', 'salma.benyoussef@queueless.tn', '20145678', 'CLIENT'], ['Hatem Gharbi', 'hatem.gharbi@queueless.tn', '22145678', 'CLIENT'], ['Lina Trabelsi', 'lina.trabelsi@queueless.tn', '23145678', 'CLIENT'],
      ['Walid Ben Ali', 'walid.benali@queueless.tn', '25145678', 'CLIENT'], ['Rania Kammoun', 'rania.kammoun@queueless.tn', '55145678', 'CLIENT'], ['Khalil Jlassi', 'khalil.jlassi@queueless.tn', '98145678', 'CLIENT'],
      ['Nesrine Mansouri', 'nesrine.mansouri@queueless.tn', '20156789', 'CLIENT'], ['Adem Ayari', 'adem.ayari@queueless.tn', '22156789', 'CLIENT'], ['Hela Zoghlami', 'hela.zoghlami@queueless.tn', '23156789', 'CLIENT'],
      ['Sami Ben Romdhane', 'sami.benromdhane@queueless.tn', '25156789', 'CLIENT'], ['Maha Bouaziz', 'maha.bouaziz@queueless.tn', '55156789', 'CLIENT'], ['Omar Rekik', 'omar.rekik@queueless.tn', '98156789', 'CLIENT'],
      ['QueueLess Administrator', 'admin@queueless.com', '20167890', 'ADMIN'], ['Sami Staff', 'staff1@queueless.com', '22167890', 'STAFF', 'tunis-downtown'], ['Leila Staff', 'staff2@queueless.com', '23167890', 'STAFF', 'sfax-center'],
      ['Alice Ben Salem', 'alice@example.com', '25167890', 'CLIENT'], ['Bob Trabelsi', 'bob@example.com', '55167890', 'CLIENT'], ['Charlie Gharbi', 'charlie@example.com', '98167890', 'CLIENT']
    ]) users[email] = await ensureSeedUser({ name, email, phone, role, branchId: branch ? branches[branch].id : null }, password);

    const services = {};
    for (const [key, org, name, description, duration, price] of [
      ['general', 'tunis', 'General Consultation', 'A general medical consultation with a qualified physician.', 20, 40], ['cardiology', 'tunis', 'Cardiology Consultation', 'Specialist consultation for heart health and follow-up.', 30, 80], ['ophthalmology', 'tunis', 'Ophthalmology Consultation', 'Vision assessment and eye health consultation.', 25, 65],
      ['gynecology', 'carthage', 'Gynecology Consultation', 'Specialist consultation and routine gynecological follow-up.', 30, 70], ['ultrasound', 'carthage', 'Ultrasound', 'Ultrasound examination performed by a qualified specialist.', 25, 70],
      ['dermatology', 'ariana', 'Dermatology Consultation', 'Assessment and treatment planning for skin conditions.', 25, 60], ['pediatrics', 'ariana', 'Pediatrics Consultation', 'A consultation focused on children health and development.', 25, 50], ['ent', 'ariana', 'ENT Consultation', 'Specialist care for ear, nose and throat conditions.', 25, 60],
      ['blood', 'sfax', 'Blood Test', 'Blood collection and laboratory testing service.', 15, 25], ['laboratory', 'sfax', 'Laboratory Analysis', 'Laboratory analysis service for prescribed tests.', 20, 35], ['xray', 'sfax', 'X-Ray', 'Radiology imaging examination with a referral.', 20, 50],
      ['dental', 'sousse', 'Dental Checkup', 'Preventive dental checkup and oral hygiene advice.', 20, 40], ['vaccination', 'sousse', 'Vaccination', 'Vaccination and immunization record update.', 15, 30]
    ]) {
      const organizationId = organizations[org].id;
      services[key] = await findOrCreate(Service, { name, organizationId }, { name, description, duration, price, isAvailable: true, organizationId });
    }

    const queues = {};
    for (const [key, branch, name] of [
      ['general-tunis', 'tunis-downtown', 'General Queue'], ['priority-tunis', 'tunis-downtown', 'Priority Queue'], ['cardiology', 'menzah', 'Cardiology Queue'], ['general-menzah', 'menzah', 'General Queue'], ['gynecology', 'carthage', 'Gynecology Queue'], ['ultrasound', 'carthage', 'Ultrasound Queue'],
      ['laboratory', 'sfax-center', 'Laboratory Queue'], ['radiology', 'sfax-center', 'Radiology Queue'], ['general-sakiet', 'sakiet', 'General Queue'], ['dental', 'sousse', 'Dental Queue'], ['vaccination', 'sousse', 'Vaccination Queue'], ['general-hammam', 'hammam', 'General Queue'], ['dermatology', 'ariana', 'Dermatology Queue'], ['pediatrics', 'ariana', 'Pediatrics Queue'], ['ent', 'soukra', 'ENT Queue']
    ]) {
      const branchId = branches[branch].id;
      queues[key] = await findOrCreate(Queue, { name, branchId }, { name, isActive: true, branchId });
    }

    const clients = ['salma.benyoussef@queueless.tn', 'hatem.gharbi@queueless.tn', 'lina.trabelsi@queueless.tn', 'walid.benali@queueless.tn', 'rania.kammoun@queueless.tn', 'khalil.jlassi@queueless.tn', 'nesrine.mansouri@queueless.tn', 'adem.ayari@queueless.tn', 'hela.zoghlami@queueless.tn', 'sami.benromdhane@queueless.tn', 'maha.bouaziz@queueless.tn', 'omar.rekik@queueless.tn'].map((email) => users[email]);
    const tickets = {};
    for (const [code, client, service, queue, position, status] of [
      ['GEN-001', 0, 'general', 'general-tunis', 1, 'COMPLETED'], ['GEN-002', 1, 'general', 'general-tunis', 2, 'IN_SERVICE'], ['GEN-003', 2, 'general', 'general-tunis', 3, 'WAITING'], ['PRI-001', 3, 'general', 'priority-tunis', 1, 'CALLED'], ['CAR-001', 4, 'cardiology', 'cardiology', 1, 'COMPLETED'], ['CAR-002', 5, 'cardiology', 'cardiology', 2, 'WAITING'], ['GYN-001', 6, 'gynecology', 'gynecology', 1, 'COMPLETED'], ['ULT-001', 7, 'ultrasound', 'ultrasound', 1, 'CALLED'], ['LAB-001', 8, 'blood', 'laboratory', 1, 'COMPLETED'], ['LAB-002', 9, 'laboratory', 'laboratory', 2, 'WAITING'], ['RAD-001', 10, 'xray', 'radiology', 1, 'SKIPPED'], ['GEN-004', 11, 'general', 'general-sakiet', 1, 'NO_SHOW'], ['DEN-001', 0, 'dental', 'dental', 1, 'COMPLETED'], ['DEN-002', 1, 'dental', 'dental', 2, 'WAITING'], ['VAC-001', 2, 'vaccination', 'vaccination', 1, 'CANCELLED'], ['GEN-005', 3, 'general', 'general-hammam', 1, 'COMPLETED'], ['DER-001', 4, 'dermatology', 'dermatology', 1, 'IN_SERVICE'], ['PED-001', 5, 'pediatrics', 'pediatrics', 1, 'WAITING'], ['ENT-001', 6, 'ent', 'ent', 1, 'CALLED'], ['OPH-001', 7, 'ophthalmology', 'general-menzah', 1, 'COMPLETED']
    ]) {
      tickets[code] = await findOrCreate(Ticket, { code }, { code, userId: clients[client].id, serviceId: services[service].id, queueId: queues[queue].id, position, status });
    }

    const appointments = [];
    for (const [client, service, date, status] of [
      [0, 'general', '2026-08-12T09:00:00', 'COMPLETED'], [1, 'cardiology', '2026-08-19T10:30:00', 'COMPLETED'], [2, 'dental', '2026-08-28T14:00:00', 'CANCELLED'], [3, 'dermatology', '2026-08-30T11:00:00', 'COMPLETED'], [4, 'gynecology', '2026-09-01T09:30:00', 'CONFIRMED'], [5, 'blood', '2026-09-01T10:00:00', 'SCHEDULED'], [6, 'pediatrics', '2026-09-01T15:00:00', 'CONFIRMED'], [7, 'ultrasound', '2026-09-02T09:00:00', 'SCHEDULED'], [8, 'xray', '2026-09-03T13:30:00', 'SCHEDULED'], [9, 'vaccination', '2026-09-04T10:00:00', 'CONFIRMED'], [10, 'ent', '2026-09-05T11:30:00', 'SCHEDULED'], [11, 'ophthalmology', '2026-09-08T16:00:00', 'SCHEDULED']
    ]) {
      const userId = clients[client].id; const serviceId = services[service].id; const appointmentDate = new Date(date);
      appointments.push(await findOrCreate(Appointment, { userId, serviceId, date: appointmentDate }, { userId, serviceId, date: appointmentDate, status }));
    }

    for (const [client, amount, status, ticketCode, appointment] of [[0, 40, 'COMPLETED', 'GEN-001'], [4, 80, 'COMPLETED', 'CAR-001'], [6, 70, 'COMPLETED', 'GYN-001'], [8, 25, 'COMPLETED', 'LAB-001'], [10, 50, 'REFUNDED', 'RAD-001'], [0, 40, 'COMPLETED', 'DEN-001'], [3, 40, 'COMPLETED', 'GEN-005'], [7, 70, 'PENDING', null, 7], [9, 30, 'PENDING', null, 9], [11, 65, 'FAILED', null, 11], [1, 80, 'COMPLETED', null, 1], [5, 25, 'PENDING', null, 5]]) {
      const ticket = ticketCode && tickets[ticketCode]; const appointmentRecord = appointment === undefined ? null : appointments[appointment];
      await findOrCreate(Payment, ticket ? { ticketId: ticket.id } : { appointmentId: appointmentRecord.id }, { userId: clients[client].id, amount, status, ticketId: ticket?.id || null, appointmentId: appointmentRecord?.id || null });
    }

    for (const [client, title, message, isRead] of [[0, 'Ticket Completed', 'Your ticket GEN-001 has been completed successfully.', true], [1, 'Ticket Called', 'Your ticket GEN-002 has been called.', false], [3, 'Ticket Called', 'Your priority ticket PRI-001 has been called.', false], [4, 'Payment Received', 'Your payment of 80 TND has been received.', true], [5, 'Appointment Confirmed', 'Your appointment has been confirmed.', false], [6, 'Ticket Called', 'Your ticket ENT-001 has been called.', false], [7, 'Appointment Scheduled', 'Your ultrasound appointment is scheduled for tomorrow.', false], [8, 'Ticket Completed', 'Your laboratory analysis has been completed successfully.', true], [9, 'Appointment Confirmed', 'Your vaccination appointment has been confirmed.', false], [10, 'Payment Refunded', 'Your payment for ticket RAD-001 has been refunded.', true], [11, 'Appointment Reminder', 'Your ophthalmology appointment is scheduled next week.', false]]) {
      await findOrCreate(Notification, { userId: clients[client].id, title }, { userId: clients[client].id, title, message: message.replace(' TND', ' DT'), isRead });
    }

    for (const [client, service, rating, comment] of [[0, 'general', 5, 'Excellent service and very short waiting time.'], [1, 'cardiology', 5, 'Professional staff and a very good experience.'], [3, 'dermatology', 4, 'The waiting time was reasonable and the staff was helpful.'], [4, 'gynecology', 5, 'Friendly staff and organized service.'], [6, 'pediatrics', 5, 'Very good service and caring medical staff.'], [8, 'blood', 4, 'Quick laboratory service and clear instructions.'], [9, 'vaccination', 5, 'Excellent service and a smooth appointment process.'], [10, 'xray', 4, 'Professional staff and an efficient radiology service.'], [11, 'ophthalmology', 5, 'Very good service with a thorough consultation.']]) {
      await findOrCreate(Review, { userId: clients[client].id, serviceId: services[service].id }, { userId: clients[client].id, serviceId: services[service].id, rating, comment });
    }

    const [organizationsCount, branchesCount, usersCount, servicesCount, queuesCount, ticketsCount, appointmentsCount, paymentsCount, notificationsCount, reviewsCount] = await Promise.all([Organization.count(), Branch.count(), User.count(), Service.count(), Queue.count(), Ticket.count(), Appointment.count(), Payment.count(), Notification.count(), Review.count()]);
    console.log(`\nOrganizations: ${organizationsCount}\nBranches: ${branchesCount}\nUsers: ${usersCount}\nServices: ${servicesCount}\nQueues: ${queuesCount}\nTickets: ${ticketsCount}\nAppointments: ${appointmentsCount}\nPayments: ${paymentsCount}\nNotifications: ${notificationsCount}\nReviews: ${reviewsCount}\n\nSeeded password: ${seedPassword}`);
  } catch (error) { console.error('Failed to seed QueueLess database:', error); process.exitCode = 1; }
  finally { await sequelize.close(); }
};

seed();
