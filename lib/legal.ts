/**
 * Bluecoller legal documents, effective 1 December 2026, as supplied by the operator.
 * Format: "# " section heading, "## " sub-heading, "- " bullet, "1. " numbered item,
 * blank line between paragraphs. Rendered by app/legal/[slug]/page.tsx.
 */
export const COMPANY = {
  operator: "Cirrus Trade Global",
  email: "info@bluecoller.in",
  grievance: "grievance@bluecoller.in",
  phone: "+91 93281 37674",
  phoneHref: "tel:+919328137674",
  address: "337, 3rd Floor, Infinity Arcade, Pratap Nagar, Vadodara, Gujarat – 390 004, India",
};

export const EFFECTIVE = "1 December 2026";

const CONTACT = `Cirrus Trade Global

Email: info@bluecoller.in

Grievance contact: grievance@bluecoller.in

Telephone: +91 9328137674

Address: 337, 3rd Floor, Infinity Arcade, Pratap Nagar, Vadodara, Gujarat – 390 004, India`;

export type LegalDoc = { slug: string; title: string; short: string; body: string };

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "terms",
    title: "Terms and Conditions",
    short: "Terms",
    body: `# 1. Introduction
These Terms and Conditions govern access to and use of the Bluecoller website, digital platform, applications, services and related facilities ("Platform").

Bluecoller is operated by Cirrus Trade Global, a partnership firm ("Operator", "we", "us" or "our"). By accessing or using the Platform, a user agrees to these Terms. If a user does not agree, the user should discontinue use.

# 2. Services
Bluecoller may provide or facilitate:
1. Worker registration and employment profiles.
1. Job listings, applications and recruitment facilitation.
1. Employer registration, candidate sourcing and shortlisting.
1. Workforce requirement enquiries and RFQ facilitation.
1. Skill development, training and assessments.
1. Candidate document or skill verification, where specifically offered.
1. Institutional and training-partner services.
1. Franchise-centre operations and business partnerships.

The availability of a service may depend on location, eligibility, verification, commercial terms and operational capacity.

# 3. Eligibility and registration
Users must provide accurate, current and complete information. Users must not impersonate another person or submit forged documents.

General worker registration and job-search services are intended for persons aged 18 years or older. Any legally permitted apprenticeship or training programme involving a person below 18 years shall be separately assessed and subject to applicable safeguards and law.

Bluecoller may refuse, suspend or close an account where information is false, unlawful, misleading or used for prohibited purposes.

# 4. Worker access and charges
Basic worker registration, creation of a profile and access to job opportunities through Bluecoller shall be free of charge.

Bluecoller shall not charge a worker a registration fee, job application fee, interview fee, placement fee or employment security deposit for access to ordinary job opportunities.

A separate paid training programme or optional service may be offered only with clear advance disclosure of its scope, provider, fees and refund terms. Payment for such a service shall not be represented as a condition for obtaining a job.

# 5. Employer services and charges
Employers may be charged for recruitment facilitation, candidate sourcing, shortlisting, verification, workforce sourcing, training or other agreed services.

The applicable scope, fee, taxes, payment milestones, replacement terms, cancellation terms and service limitations shall be stated in a separate proposal, order form or employer service agreement.

# 6. Job listings and recruitment
Employers are responsible for the accuracy and legality of vacancies submitted by them, including job duties, location, wages or salary, working hours, eligibility, shift details and employment conditions.

Bluecoller may review, reject, suspend or remove a vacancy. Publication of a vacancy does not constitute a guarantee that the employer has been fully verified or that the job will remain available.

Bluecoller may introduce candidates, facilitate applications, shortlist profiles or coordinate interviews. Final selection, employment terms and hiring decisions remain with the employer unless a separate written agreement provides otherwise.

Bluecoller does not guarantee selection, placement, a particular salary, continued employment or a specific number of interviews.

# 7. Workforce RFQs and manpower requirements
Bluecoller may facilitate workforce requirement enquiries, quotations, candidate sourcing or introductions between employers and service providers.

An RFQ or quotation is not automatically a binding supply contract. Scope, headcount, qualifications, location, shifts, rates, statutory responsibilities, insurance, supervision, payment and liability must be agreed in a separate written contract.

If the Operator undertakes contract staffing or manpower supply, the parties must execute a specific agreement that reflects the actual legal and operational arrangement and applicable labour laws.

# 8. Training and assessment
Training details shall identify, as applicable, the course provider, course duration, learning outcomes, eligibility, assessment, fees and certificate issuer.

A Bluecoller course-completion certificate is not automatically a government-recognised qualification or statutory licence. No such recognition shall be claimed unless the relevant approval, affiliation or awarding-body authority has been obtained.

Training enrolment, fees, cancellation and refund conditions shall be governed by the course-specific enrolment terms.

Training completion does not guarantee employment or a particular salary.

# 9. Verification
Bluecoller may undertake or arrange identity, contact, document, employment, business or skill checks where offered and legally permitted.

Verification labels shall describe only the checks actually completed. Verification is not an absolute guarantee of a person's character, competence, financial position, employment history or future conduct.

Users must provide genuine documents and authorise checks where required.

# 10. Franchise and partner centres
A centre may operate under the Bluecoller brand only after execution of a separate written franchise agreement and completion of the required onboarding and approvals.

A franchisee shall comply with the franchise agreement, approved brand guidelines, worker-free registration policy, data protection procedures, training standards and audit requirements.

A franchisee is not authorised to make government recognition claims, issue unauthorised certificates, collect prohibited worker fees or bind the Operator to obligations without written authority.

# 11. Payments, cancellations and refunds
Employer and institutional charges shall be governed by the applicable proposal, invoice or service agreement.

Training fees and other paid services shall be subject to the applicable published cancellation and refund terms.

No payment shall be demanded from workers for basic job registration or ordinary job applications. Refunds, where applicable, shall be processed under the relevant policy and contract.

# 12. Prohibited activities
Users shall not:
- Publish fictitious or misleading vacancies.
- Demand money from workers for jobs or interviews.
- Submit forged or unauthorised documents.
- Harass, threaten, exploit or unlawfully discriminate against any person.
- Misuse candidate information or contact details.
- Circumvent security or attempt unauthorised access.
- Upload malware, unlawful content or third-party confidential information without authority.
- Make false claims about Bluecoller, its services or its affiliations.

# 13. Personal data and communications
Personal data shall be handled in accordance with the Bluecoller Privacy Policy and applicable law. Users should review that policy before submitting personal information.

The Operator may send service-related communications, application updates, notices and other communications relevant to the user's relationship with the Platform.

Marketing communications shall be handled in accordance with applicable requirements and user preferences.

# 14. Intellectual property
The Bluecoller name, logo, website design, text, graphics, software, database structure and other original materials are owned by or licensed to the Operator, except third-party materials identified as such.

Users may not copy, reproduce, distribute or commercially exploit such materials without prior written permission.

# 15. Third-party services
The Platform may contain links to or integrations with third-party websites, employers, training providers, verification agencies and service providers. Their services are subject to their own terms and privacy practices.

The Operator is not responsible for independent third-party conduct except to the extent liability cannot lawfully be excluded or is otherwise assumed under a written agreement.

# 16. Suspension and termination
The Operator may restrict, suspend or terminate access where a user breaches these Terms, provides false information, misuses data, engages in fraud or creates a legal, security or safety risk.

Where practicable, the user may be informed of the reason and any available review process. Suspension shall not remove accrued payment obligations or statutory rights.

# 17. Disclaimer and limitation of liability
The Platform is provided on an "as available" basis. The Operator does not warrant uninterrupted access or the accuracy of every user-submitted listing.

Nothing in these Terms excludes liability for fraud, wilful misconduct, death or personal injury caused by negligence, or any liability that cannot legally be excluded.

Subject to the foregoing, the Operator shall not be liable for indirect or consequential losses arising from independent employer decisions, user-submitted information or third-party services, except where applicable law or a written contract provides otherwise.

# 18. Indemnity
A user shall be responsible for losses, claims and costs arising from the user's unlawful conduct, fraud, material misrepresentation, infringement of third-party rights or breach of these Terms, to the extent legally recoverable.

# 19. Grievances
Complaints may be sent to the Grievance Officer, Bluecoller, at grievance@bluecoller.in. The Operator shall acknowledge and review complaints in accordance with the Grievance Redressal Policy and applicable law.

# 20. Governing law and jurisdiction
These Terms shall be governed by the laws of India. Subject to mandatory statutory jurisdiction and applicable law, courts of competent jurisdiction at Vadodara, Gujarat shall have jurisdiction over disputes arising from these Terms.

# 21. Changes
The Operator may revise these Terms to reflect changes in services, law or business operations. The latest version and effective date shall be published on the Platform.

# 22. Contact
${CONTACT}`,
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    short: "Privacy",
    body: `# 1. Purpose and scope
This Privacy Policy explains how Bluecoller collects, uses, stores, shares and protects personal data when individuals use the Platform, register as workers, apply for jobs, engage as employers, enrol in training or interact with a franchise or institutional centre.

The Operator shall determine its data protection responsibilities based on the purposes and means of processing actually undertaken. Where Bluecoller engages a service provider to process personal data on its behalf, appropriate contractual and security arrangements shall be maintained.

# 2. Personal data collected
Depending on the service, Bluecoller may collect:
- Name, date of birth or age eligibility, contact details and address.
- Identity and address documents where required for a specific purpose.
- Education, qualifications, trade, skills, experience and employment history.
- Resume, photograph, profile information and job preferences.
- Job applications, interview status and employer communications.
- Training enrolment, attendance, assessment and completion records.
- Employer or institutional name, authorised contact details and business information.
- Payment and invoice information for paid services.
- Technical information such as IP address, device, browser, access logs and cookie preferences.

Bluecoller shall seek to limit collection to information reasonably required for the stated purpose.

# 3. Purposes of processing
Personal data may be used for:
1. Creating and maintaining user accounts.
1. Preparing worker profiles and enabling job applications.
1. Sharing candidate profiles with relevant employers where authorised and legally permitted.
1. Employer onboarding and vacancy administration.
1. Recruitment facilitation and workforce sourcing.
1. Training enrolment, attendance, assessment and certification administration.
1. Verification checks where specifically offered and appropriately authorised.
1. Customer support, grievance handling and fraud prevention.
1. Invoicing, accounting and payment administration.
1. Platform security, improvement and legal compliance.

# 4. Consent and notices
Where consent is the applicable legal basis, Bluecoller shall provide an appropriate notice and obtain consent in the manner required by applicable law.

Consent requests shall identify the purpose and relevant categories of personal data. Where required, users shall be able to withdraw consent through an available channel. Withdrawal may affect services that depend on the relevant data.

# 5. Sharing and disclosure
Personal data may be shared, as appropriate and lawfully, with:
- Employers receiving relevant candidate profiles.
- Training providers and assessment partners.
- Verification agencies, where checks are authorised.
- Technology, hosting, communication and support vendors.
- Franchisees or centres where required for the service and subject to access controls.
- Government authorities, courts or law-enforcement bodies where legally required.

Bluecoller shall not sell personal data. Sharing shall be limited to the stated purpose, applicable law and appropriate safeguards.

# 6. Candidate profile sharing
A worker's profile shall be shared with an employer for recruitment purposes only through an appropriate Platform process or other lawful authorisation.

Workers should avoid uploading unnecessary sensitive information. Bluecoller may limit access to documents and contact details until required for a legitimate recruitment stage.

# 7. Verification and background checks
Where Bluecoller offers verification, it shall disclose the nature of the relevant check and obtain authorisation or consent where required. Checks may be performed by an external service provider.

A verification result is limited to the sources and checks actually undertaken and is not a guarantee of future conduct or performance.

# 8. Retention and deletion
Personal data shall be retained only for as long as reasonably necessary for the stated purpose, legal requirements, contractual obligations, dispute management and legitimate operational needs.

Bluecoller shall maintain a documented retention schedule for worker profiles, employer records, training records, verification records, invoices and support complaints.

Where a valid deletion request is received, Bluecoller shall assess and act on it in accordance with applicable law. Certain records may need to be retained where required by law or for the establishment, exercise or defence of legal claims.

# 9. Security
The Operator shall maintain appropriate technical and organisational safeguards, which may include role-based access, authentication, secure hosting, access logs, backup controls, staff confidentiality obligations and vendor security requirements.

No internet transmission or storage system can be guaranteed to be completely secure. Users should protect their account credentials and promptly report suspected misuse.

# 10. Data incidents
Suspected loss, unauthorised access, alteration or disclosure of personal data shall be escalated to the designated privacy/security contact for investigation, containment, documentation and legally required notifications.

# 11. Cookies and analytics
The Platform may use necessary cookies and, where enabled, analytics or preference cookies. Non-essential cookies shall be managed through the cookie notice and available preference controls in accordance with applicable requirements.

Further details are provided in the Cookie Policy.

# 12. User rights and requests
Subject to applicable law and the legal status of the relevant provisions, individuals may request access to information about processing, correction, updating, deletion, withdrawal of consent, grievance redressal or other available rights.

Requests may be sent to info@bluecoller.in or the grievance contact below. Bluecoller may seek reasonable information to verify the requester's identity.

# 13. Children and minors
General worker registration is intended for individuals aged 18 years and above. Any permitted programme involving a minor shall be handled separately with legally required safeguards and authorisations.

# 14. Third-party links
The Platform may link to third-party websites or services. Their privacy practices are governed by their own policies.

# 15. Policy changes
This Policy may be revised to reflect changes in the Platform, processing activities or applicable law. The current version and effective date shall be displayed on the Platform.

# 16. Contact and grievance
${CONTACT}`,
  },
  {
    slug: "refunds",
    title: "Payment, Cancellation and Refund Policy",
    short: "Refunds",
    body: `# 1. Scope
This Policy applies to paid services offered by Bluecoller, including employer recruitment services, workforce sourcing, institutional services, training programmes and other paid services expressly offered by the Operator.

# 2. Free worker services
Basic worker registration, worker profile creation and access to ordinary job opportunities shall be free of charge.

No worker shall be required to pay a registration fee, job application fee, interview fee, placement fee or employment security deposit to access ordinary job opportunities through Bluecoller.

# 3. Employer and institutional charges
Employers and institutional clients may be charged according to a written proposal, service order, invoice or separate agreement. The applicable price, taxes, payment date, scope and deliverables shall be disclosed before the client becomes liable to pay.

# 4. Training fees
Where a paid training programme is offered, the course page or enrolment document shall disclose:
- Course and provider details.
- Total fee and applicable taxes.
- Payment schedule.
- Course duration and delivery mode.
- Cancellation and refund conditions.
- Assessment and certificate details.

# 5. Cancellation
Cancellation requests must be submitted in writing to info@bluecoller.in, with the relevant invoice, enrolment or order reference.

For recruitment and employer services, cancellation and any applicable fee shall be determined by the signed service agreement or proposal. Work already completed, third-party costs and agreed milestones may be chargeable where lawfully contracted.

For training programmes, the course-specific cancellation conditions shall apply. If no course-specific terms were disclosed before payment, the request shall be reviewed fairly in accordance with applicable law.

# 6. Refunds
A refund may be considered where:
- A service is cancelled by Bluecoller and the relevant amount is refundable under the contract.
- A duplicate or excess payment is received.
- A paid service is not delivered in accordance with the applicable agreement and a refund is legally or contractually due.
- A refund is otherwise required by applicable law.

Refunds shall be processed to the original payment method where practicable. Processing times may depend on the bank, payment gateway or financial institution.

# 7. Non-refundable charges
Any non-refundable fee, deduction or third-party expense must be clearly disclosed before payment and must be lawful and contractually enforceable. Bluecoller shall not impose undisclosed charges.

# 8. Disputes
Payment disputes may be raised at info@bluecoller.in. Users should provide transaction details and supporting documents.

# 9. No job purchase
Payment for training or any optional service does not buy a job, guarantee an interview or guarantee selection.

# 10. Contact
Email: info@bluecoller.in

Grievance contact: grievance@bluecoller.in`,
  },
  {
    slug: "grievance",
    title: "Grievance Redressal Policy",
    short: "Grievances",
    body: `# 1. Purpose
This Policy provides a channel for workers, employers, training participants, institutions, franchisees and other users to report complaints concerning Bluecoller services.

# 2. Grievance contact
Grievance Officer, Bluecoller

Email: grievance@bluecoller.in

General support: info@bluecoller.in

Address: 337, 3rd Floor, Infinity Arcade, Pratap Nagar, Vadodara, Gujarat – 390 004, India

# 3. Complaints covered
Complaints may relate to:
- False or misleading job listings.
- Demands for money from workers.
- Employer or recruiter misconduct.
- Misuse or disclosure of personal data.
- Training fees, course delivery or certificate claims.
- Franchise-centre conduct.
- Payment, cancellation or refund matters.
- Website access and account issues.
- Harassment, discrimination or safety concerns.

# 4. Information to provide
A complainant should provide their name, contact details, relevant account or transaction reference, a description of the issue and available supporting documents. A complaint may be considered even if some information is unavailable.

# 5. Acknowledgement and review
Bluecoller aims to acknowledge a complaint within two working days and conduct an initial review within seven working days.

The Operator aims to provide a reasoned response within thirty days, subject to complexity, evidence, third-party responses and any shorter statutory deadline that applies.

These are internal service targets and do not replace statutory timelines.

# 6. Investigation and action
The Operator may request further information, review records, contact relevant parties, suspend a vacancy or account, restrict data access or take other proportionate action.

Where a complaint concerns an independent employer, franchisee or training partner, Bluecoller may refer the complaint to that organisation while taking appropriate action within its contractual and legal authority.

# 7. Confidentiality and protection
Complaints shall be handled with reasonable confidentiality. Retaliation against a person who raises a genuine complaint or assists an inquiry is prohibited.

# 8. Escalation
If the complainant is dissatisfied with the response, the matter may be escalated to the senior management of Cirrus Trade Global through the same grievance email, with the original complaint reference.

Nothing in this Policy restricts access to a court, statutory authority or other lawful remedy.

# 9. Contact
Grievance Officer, Bluecoller

Email: grievance@bluecoller.in`,
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    short: "Cookies",
    body: `# 1. Introduction
This Cookie Policy explains how Bluecoller may use cookies and similar technologies on its website and digital services.

# 2. What are cookies?
Cookies are small text files placed on a user's device by a website. They may support website operation, user preferences, security, analytics and performance measurement.

# 3. Categories of cookies
Bluecoller may use:
- Strictly necessary cookies: required for security, login, session management and core website functionality.
- Preference cookies: used to remember language, display or other user preferences.
- Analytics cookies: used, where enabled, to understand website usage and improve performance.
- Marketing cookies: used only where applicable and subject to appropriate consent or preference controls.

# 4. Consent and controls
Where consent is required, non-essential cookies shall not be activated before the required consent is obtained. Users should be provided with appropriate cookie preference controls.

Users may also manage cookies through their browser settings. Disabling certain cookies may affect website functionality.

# 5. Third-party cookies
Bluecoller may use third-party tools for analytics, hosting, payment processing, security or communication. Those providers may use their own cookies subject to their policies and applicable law.

# 6. Changes
This Policy may be updated when the website's technology or applicable legal requirements change.

# 7. Contact
Email: info@bluecoller.in

Grievance contact: grievance@bluecoller.in`,
  },
  {
    slug: "policies",
    title: "Operational Policy Manual",
    short: "Policies",
    body: `Operator: Cirrus Trade Global · Brand: Bluecoller · Support: info@bluecoller.in · Grievance: grievance@bluecoller.in · Telephone: +91 9328137674

# Policy 1 – Worker protection, fair recruitment and no-fee policy
## 1. Purpose
Bluecoller is committed to fair access to employment and protection of job seekers against recruitment-related fraud, exploitation and misleading employment claims.
## 2. Free worker access
Basic worker registration, worker-profile creation and access to ordinary job opportunities through Bluecoller shall be free.

Bluecoller, its authorised staff, recruiters and franchisees shall not demand registration fees, job application fees, interview fees, placement fees or employment security deposits from workers.
## 3. Employer charges
Employers may be charged for recruitment facilitation, candidate sourcing, shortlisting, verification, workforce sourcing, training or other agreed services. Such charges shall be governed by written commercial terms.
## 4. Prohibited conduct
The following are prohibited:
- Demanding money from a candidate in exchange for a job, interview or selection.
- Publishing fictitious vacancies or materially misleading job descriptions.
- Misrepresenting wages, working hours, location, accommodation or benefits.
- Retaining original identity documents or certificates without lawful authority.
- Harassment, coercion, threats or unlawful discrimination.
- Unauthorised wage deductions or employment-related deposits.
- Misuse of candidate contact details or personal documents.
## 5. Employer verification
Bluecoller may conduct business, address, contact or other checks appropriate to the service. Verification shall be limited to the checks actually performed and is not an absolute guarantee of future conduct or financial standing.
## 6. Complaints and enforcement
Workers may report suspected fraud, demands for money, harassment, unsafe conditions or false job information through the grievance channel. Bluecoller may suspend vacancies, employer accounts, recruiters or franchise centres pending investigation and may terminate relationships for confirmed serious or repeated violations.

# Policy 2 – Equal opportunity and non-discrimination
## 1. Commitment
Bluecoller supports fair and merit-based access to employment and training opportunities.
## 2. Fair treatment
Employers, recruiters, trainers and franchisees using Bluecoller shall not engage in unlawful discrimination in recruitment, selection, training, assessment or workplace treatment.
## 3. Genuine job requirements
Job descriptions should state genuine occupational requirements, qualifications, experience, location, shift pattern and compensation. Any physical or other eligibility requirement must be relevant to the actual role and consistent with applicable law.
## 4. Reporting
A person who believes they have experienced discrimination may submit a complaint to the Grievance Officer.
## 5. Action
Bluecoller may review complaints, seek explanations, suspend listings or accounts and terminate relationships where serious or repeated violations are established.

# Policy 3 – Prevention of sexual harassment and workplace conduct
## 1. Scope
Bluecoller expects professional and respectful conduct across its offices, training centres, recruitment activities, events, digital channels and franchise operations.
## 2. Prohibited conduct
Sexual harassment, intimidation, stalking, unwanted sexual advances, sexually coloured remarks, inappropriate messages and retaliation against complainants or witnesses are prohibited.
## 3. Operator's statutory obligations
Cirrus Trade Global shall assess and comply with its obligations under the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013, including constitution of an Internal Committee where the statutory conditions apply.
## 4. Franchise and training centres
Each franchisee and training partner must comply with applicable workplace harassment law and maintain the required complaint-handling arrangements. The franchise or partner agreement shall allocate operational responsibilities without limiting statutory rights.
## 5. Confidentiality and non-retaliation
Complaints shall be handled in accordance with applicable law and confidentiality requirements. Retaliation against a complainant, witness or person assisting an inquiry is prohibited.
## 6. Statutory rights
Nothing in this policy limits the jurisdiction of a legally constituted Internal Committee or Local Committee or any statutory right of a complainant.

# Policy 4 – Age eligibility and child protection
## 1. General platform eligibility
General worker registration and employment marketplace access are intended for individuals aged 18 years and above.
## 2. Minors
Bluecoller shall not facilitate prohibited employment of children or adolescents. Any legally permitted apprenticeship, vocational exposure or training involving a person below 18 years shall be separately assessed under applicable law, with all required safeguards, permissions and parental or guardian involvement.
## 3. Employer responsibility
Employers must verify the age and legal eligibility of persons they engage and must not publish vacancies involving prohibited child labour.
## 4. Training centres
Training partners and franchisees must maintain appropriate age-verification and safeguarding procedures for programmes that lawfully admit persons below 18 years.
## 5. Reporting
Suspected child labour, exploitation or unsafe engagement of minors must be escalated promptly to the designated compliance contact and, where required, the competent authorities.

# Policy 5 – Workplace safety and worker welfare
## 1. Commitment
Bluecoller promotes safe and lawful working conditions for workers introduced, sourced or trained through its services.
## 2. Employer obligations
Employers remain responsible for workplace safety, statutory registrations, wages, working hours, protective equipment, welfare facilities and other legal obligations applicable to their establishment and workforce arrangement.
## 3. Job information
Where practicable, job postings should disclose the nature of work, work location, shift arrangements, material hazards, required protective equipment and relevant qualification requirements.
## 4. Training-centre safety
Training centres shall maintain suitable safety procedures, equipment safeguards, emergency arrangements, first-aid provisions and attendance records.
## 5. Incident reporting
Workers may report accidents, unsafe conditions, non-payment of wages or other serious workplace concerns through the grievance channel.
## 6. Legal relationship
Bluecoller does not become the employer merely by publishing a vacancy or introducing a candidate. The actual legal relationship and responsibilities depend on the facts, applicable law and relevant written agreement.

# Policy 6 – Skill training, assessment and certification
## 1. Course information
Each course page shall state, as applicable, course title, learning outcomes, eligibility, duration, delivery mode, assessment method, attendance requirements, fees and certificate issuer.
## 2. Training partners
Training delivered by a franchisee or third-party institution shall identify the actual training provider and the organisation responsible for assessment and certification.
## 3. Certification claims
A Bluecoller course-completion certificate shall not be represented as a government-recognised qualification, NSQF-aligned qualification, NCVET-recognised award or statutory licence unless the relevant recognition, accreditation, awarding-body arrangement or authorisation has been obtained.
## 4. Assessment records
Assessment criteria shall be communicated before enrolment. Attendance, assessment and completion records shall be maintained accurately.
## 5. Fees and refunds
Course fees, instalments, cancellation, batch postponement, refunds and transfer rules shall be disclosed before payment and governed by the applicable enrolment agreement.
## 6. Placement
Training completion does not guarantee employment, salary level, promotion or placement.

# Policy 7 – Employer and vacancy integrity
## 1. Employer onboarding
Employers may be required to provide legal name, business address, authorised contact details, business registration information and other verification documents.
## 2. Vacancy accuracy
Employers must provide accurate job title, job description, location, salary or wage range, working hours, shift details, eligibility criteria and selection process.
## 3. Employer conduct
Employers must not use Bluecoller to advertise illegal work, collect unlawful deposits, mislead applicants, discriminate unlawfully or circulate fraudulent vacancies.
## 4. Candidate data
Employers may use candidate information only for the recruitment or workforce purpose for which it was shared and in accordance with applicable data protection requirements and contractual restrictions.
## 5. Suspension
Bluecoller may reject, suspend or remove an employer or vacancy where information is incomplete, misleading, unlawful or subject to a credible complaint.

# Policy 8 – Franchise centre operating and brand compliance
## 1. Separate agreement
Each Bluecoller centre shall operate only after execution of a separate written franchise agreement and completion of required onboarding and approvals.
## 2. Brand use
A franchisee may use the Bluecoller name, logo, colours, signage, templates and operating material only within the scope and term of its franchise agreement.
## 3. No unauthorised representation
A franchisee shall not claim to be the owner of Bluecoller, a government office, a government employment exchange or an authorised certification body unless separately and expressly authorised.
## 4. Worker fee prohibition
Franchisees shall not charge workers for basic registration, job applications or access to ordinary employment opportunities. Any permitted paid training must have transparent advance disclosures and a separate enrolment arrangement.
## 5. Centre standards
Each centre must maintain:
- Approved signage and brand identity.
- Trained and authorised personnel.
- Worker registration and consent procedures.
- Employer verification and vacancy validation records.
- Complaint and incident registers.
- Data security and access controls.
- Training safety and attendance records, where training is offered.
- Current fee displays and receipts for permitted paid services.
## 6. Audit and corrective action
Bluecoller may inspect records, review centre performance, conduct quality audits and require corrective action in accordance with the franchise agreement.
## 7. Suspension and termination
Unauthorised fee collection, fraud, misuse of worker data, false certification claims, serious misconduct or repeated brand violations may result in suspension or termination in accordance with the franchise agreement and applicable law.

# Policy 9 – Data access, retention and information security
## 1. Access control
Worker, employer, institutional and franchise data shall be accessible only to authorised personnel who require access for legitimate business purposes.
## 2. Data minimisation
Bluecoller shall collect only information reasonably required for registration, recruitment, verification, training, workforce services, legal compliance or other disclosed purposes.
## 3. Security controls
The Operator shall implement appropriate technical and organisational safeguards, including role-based access, strong authentication, secure backups, access logs, device controls, staff confidentiality obligations and encryption where appropriate.
## 4. Sharing
Personal data shall not be sold. Data may be shared with employers, service providers, verification partners, training partners or authorities only for disclosed and lawful purposes, subject to appropriate safeguards and permissions where required.
## 5. Retention
Data shall be retained according to a documented retention schedule, taking account of the purpose of collection, legal requirements, contractual obligations, dispute periods and deletion requests.
## 6. Incident response
Suspected data loss, unauthorised access or disclosure must be reported immediately to the designated privacy/security contact. The Operator shall investigate, contain, document and make legally required notifications.
## 7. Review
This policy shall be reviewed periodically and whenever there is a material change in law, platform architecture or business operations.

# Policy 10 – Complaint escalation and service response
## 1. Channels
Complaints may be submitted through info@bluecoller.in, the grievance email or another designated website channel.
## 2. Acknowledgement
Bluecoller aims to acknowledge complaints within two working days.
## 3. Initial review
Bluecoller aims to conduct an initial review within seven working days. Complex matters may require additional time, with an update to the complainant.
## 4. Resolution
Bluecoller aims to provide a reasoned response within thirty days, subject to the nature of the complaint, availability of evidence and any statutory timelines that apply.
## 5. Escalation
Unresolved matters may be escalated to senior management of Cirrus Trade Global through grievance@bluecoller.in.
## 6. Statutory rights
These service targets do not replace or extend any mandatory statutory complaint, appeal or redressal timelines.`,
  },
];
