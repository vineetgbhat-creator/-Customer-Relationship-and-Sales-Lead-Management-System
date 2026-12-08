# Customer Relationship and Sales Lead Management System

Lightweight CRM: **Angular 17** (UI) + **Spring Boot 3 / Spring Data JPA** (REST API) + **MySQL 8** (InnoDB).
No login / security module (as per the problem statement).

## Folder layout
```
crm/
├── backend/    Spring Boot project (pom.xml, src/main/java/com/edutech/...)
├── frontend/   Angular project (package.json, src/app/...)
├── database/   schema.sql  (tables, FKs, constraints, sample data)
├── postman/    CRM_API.postman_collection.json
└── docs/       ER diagram, screenshots, report
```

### Backend packages (`com.edutech`)
| Package | Contents |
|---|---|
| `model` | `@Entity` classes: Company, Contact, Lead, Activity, Opportunity (`@Id`, `@GeneratedValue`, validation annotations) |
| `repository` | Spring Data JPA interfaces |
| `service` | Business rules; throw `UserException` on rule violations |
| `controller` | REST controllers (`/api/...`) |
| `exception` | `UserException`, `GlobalExceptionHandler` (JSON error responses) |
| `dto` | `DashboardSummary` |

## How to run
1. **MySQL**: create the schema and sample data: `mysql -u root -p < database/schema.sql`
   (or just start the backend: Hibernate `ddl-auto=update` creates the tables; run only the INSERT part for sample data).
2. **Backend**: set credentials as environment variables (never commit them), then run
   ```
   cd backend
   set DB_USER=root & set DB_PASSWORD=your_password      (Windows)   # export DB_USER=... on Linux/macOS
   mvn spring-boot:run
   ```
   API: http://localhost:8080/api
3. **Frontend**:
   ```
   cd frontend
   npm install
   npm start
   ```
   UI: http://localhost:4200
4. **Postman**: import `postman/CRM_API.postman_collection.json` (variable `baseUrl` = `http://localhost:8080`).

## REST API summary
| Resource | Endpoints |
|---|---|
| Companies | `GET /api/companies?q=` · `GET /api/companies/{id}` · `POST` · `PUT /{id}` · `DELETE /{id}` |
| Contacts | `GET /api/contacts?q=&companyId=` · `GET /{id}` · `POST` · `PUT /{id}` · `DELETE /{id}` |
| Leads | `GET /api/leads?status=&assignedTo=` · `GET /{id}` · `POST` · `PUT /{id}` · `PATCH /{id}/status` · `DELETE /{id}` |
| Activities | `GET /api/activities?leadId=&completed=` · `GET /{id}` · `POST` · `PUT /{id}` · `PUT /{id}/complete` · `DELETE /{id}` |
| Opportunities | `GET /api/opportunities?stage=&closeFrom=&closeTo=` · `GET /{id}` · `POST` · `PUT /{id}` · `DELETE /{id}` |
| Dashboard | `GET /api/dashboard` |

Status codes: `200` OK, `201` Created, `400` validation / business-rule error, `404` not found, `409` conflict (duplicate or blocked delete).

## Delete / status rules (documented archive approach)
| Entity | Rule |
|---|---|
| Company | Delete blocked if it has contacts or leads -> set status `INACTIVE` (deactivate). Inactive companies cannot receive new contacts/leads. |
| Contact | Delete blocked if linked to any lead. |
| Lead | Delete blocked if it has activities or opportunities -> mark `LOST`. A LOST lead cannot be re-opened or receive activities. |
| Activity | Can be deleted; completing needs an outcome and can be done only once. |
| Opportunity | `WON` opportunities cannot be deleted. Only a `QUALIFIED` lead can be converted (lead becomes `CONVERTED`). WON forces probability 100, LOST forces 0. |

## Other validation rules
Company name unique; contact email unique + valid format; phone exactly 10 digits; contact must belong to the lead's company;
estimated value > 0 (max 13 digits + 2 decimals); probability 0-100; due/close dates cannot be before the lead's created date.

> Note: the table for leads is called `sales_lead` because `LEAD` is a reserved word in MySQL 8.
