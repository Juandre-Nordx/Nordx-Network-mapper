# 6. APPLICATION STRUCTURE

Develop the application around the following hierarchy:

Company
    Users
    Clients
        Sites
            Projects
                Surveys
                Drawings
                Equipment
                Network diagrams
                CCTV designs
                Quotations
                Tasks
                Procurement
                Installation records
                Commissioning
                Documents
                Handover
            Installed assets
            Maintenance history

A client may have multiple sites.

A site may have multiple projects.

A project may have multiple drawings.

A physical device may participate in multiple drawings and future
maintenance projects.

Maintain historical project records when equipment changes.

---

# 7. USER INTERFACE AND DESIGN

Build a modern, premium, professional engineering application.

Visual direction:

- Clean technical interface
- Dark navy and charcoal navigation
- White and light-grey workspaces
- Nordx blue or cyan accents
- Consistent typography
- Professional engineering icons
- Subtle shadows
- Clear status colours
- Accessible contrast
- Responsive layouts
- Optional dark mode
- Minimal unnecessary visual clutter

Preserve recognisable Nordx branding.

The interface must be suitable for extended daily use.

Prioritise desktop engineering workflows while providing mobile
support for technicians.

## Main sidebar

- Dashboard
- Clients
- Sites
- Projects
- Calendar
- Tasks
- Site Designer
- CCTV Designer
- Network Mapper
- Equipment Library
- Quotations
- Procurement
- Inventory
- Maintenance
- Documents
- Reports
- Administration
- Settings

Group navigation logically and prevent unnecessary duplication.

## Global top navigation

Include:

- Global search
- Current company
- Notifications
- Quick-create button
- Help
- User profile
- Application version

Every major page must include appropriate loading, empty, error
and success states.

No dead buttons.
No fake functionality.
No placeholder production statistics.
No unfinished navigation links.

---

# V0.2 — PROJECT MANAGEMENT FOUNDATION

Implement a complete project management foundation.

## Client management

Support:

- Company name
- Trading name
- Client reference
- Registration number
- VAT number
- Billing address
- Physical address
- GPS coordinates
- Multiple contact persons
- Telephone numbers
- Email addresses
- Client notes
- Documents
- Active and archived status

## Site management

Support:

- Site name
- Site reference
- Address
- GPS location
- Site contacts
- Access instructions
- Working hours
- Site photographs
- Existing infrastructure
- Site-specific notes
- Multiple buildings
- Multiple floors
- Historical projects

## Project management

Every project must support:

- Automatically generated project number
- Project name
- Client
- Site
- Project type
- Description
- Scope of work
- Project manager
- Assigned technicians
- Priority
- Start date
- Completion deadline
- Estimated budget
- Approved budget
- Actual expenditure
- Selling price
- Progress
- Notes
- Attachments
- Activity history

Example reference:

NDX-2026-0001

Ensure project numbers are unique and concurrency-safe.

## Project statuses

- Enquiry
- Site survey required
- Site survey completed
- Design in progress
- Costing
- Quotation submitted
- Awaiting approval
- Approved
- Procurement
- Scheduled
- Installation in progress
- Testing
- Snagging
- Awaiting handover
- Completed
- On hold
- Cancelled
- Archived

Support configurable workflows and authorised status changes.

## Project workspace

Each project must have an organised workspace containing:

1. Overview
2. Site survey
3. Drawings
4. CCTV design
5. Network topology
6. Equipment
7. Bill of materials
8. Costing
9. Quotations
10. Procurement
11. Tasks
12. Calendar
13. Installation
14. Commissioning
15. Documents
16. Handover
17. Activity history

---

# V0.3 — DASHBOARD, TASKS AND SCHEDULING

## Management dashboard

Display real database information including:

- Total active projects
- Projects awaiting approval
- Overdue projects
- Upcoming installations
- Outstanding tasks
- Technician workload
- Equipment awaiting delivery
- Outstanding commissioning
- Projects over budget
- Monthly approved project value
- Estimated project profitability
- Recently updated projects
- Maintenance due

Support filters by date, project manager, technician, client,
project type and status.

## Task management

Implement:

- Task creation
- Subtasks
- Assigned users
- Multiple technicians
- Due dates
- Priorities
- Dependencies
- Checklists
- Comments
- Attachments
- Photographic evidence
- Time tracking
- Completion review
- Recurring tasks
- Blocked task reasons

Task views:

- List
- Kanban board
- Calendar
- Timeline
- Gantt chart

Tasks must be linkable to equipment, drawing locations and
specific project milestones.

Example:

CAM-01
Install north perimeter thermal camera.

Automatically generate configurable installation and commissioning
tasks from project equipment.

Prevent duplicate tasks when generation is repeated.

## Scheduling

Include:

- Technician availability
- Daily, weekly and monthly calendars
- Installation scheduling
- Drag-and-drop scheduling
- Scheduling conflict warnings
- Estimated versus actual hours
- Team assignments

---

# V0.4 — INTERACTIVE SITE DESIGNER

Build a professional interactive site planning environment.

## Background sources

Support:

- Interactive geographical maps
- Satellite imagery through licensed providers
- Uploaded aerial photographs
- PNG and JPEG images
- PDF floor plans
- Architectural drawings
- Blank engineering canvas
- Multiple floors
- Multiple buildings

Use Leaflet, MapLibre or another suitable maintained mapping
library after evaluating the current architecture.

Respect provider licensing, attribution and usage restrictions.

Map provider credentials must be configurable.

Provide a functional uploaded-plan mode when external map services
are unavailable.

## Drawing tools

Implement:

- Select
- Pan
- Zoom
- Fit to screen
- Multi-select
- Undo
- Redo
- Copy
- Paste
- Duplicate
- Delete
- Rotate
- Resize
- Snap to grid
- Snap to objects
- Alignment guides
- Group and ungroup
- Lock and unlock
- Show and hide layers
- Keyboard shortcuts
- Autosave
- Revision history
- Full-screen mode

## Measurement tools

Implement:

- Point-to-point distance
- Multi-point distance
- Area measurement
- Perimeter measurement
- Cable route measurement
- Scale calibration
- Dimension annotations

Allow an engineer to select two points on an uploaded drawing and
enter the known real-world distance.

Calculate all subsequent measurements using this calibration.

Use appropriate geographical distance calculations for GPS maps.

Clearly distinguish calibrated and uncalibrated drawings.

## Drawing objects

Support:

- Buildings
- Walls
- Doors
- Windows
- Roads
- Fences
- Gates
- Poles
- Trees
- Restricted areas
- Trenches
- Cable routes
- Equipment cabinets
- Power points
- Labels
- Notes
- Direction arrows
- Custom shapes

## Layers

Support independently visible and lockable layers:

- Base map
- Buildings
- CCTV
- Camera coverage
- Networking
- Wireless
- Fibre
- Copper cabling
- Power
- Access control
- Alarm systems
- Dimensions
- Annotations

Store drawing coordinates and real-world measurements in a way
that remains consistent across zoom, export and reload.

---

# V0.5 — PROFESSIONAL CCTV DESIGNER

Develop a dedicated CCTV planning engine integrated with the
site designer.

## Camera types

Support:

- Bullet
- Dome
- Turret
- PTZ
- Fisheye
- Panoramic
- 180-degree
- 360-degree
- Thermal
- Bi-spectrum thermal
- ANPR
- Multi-sensor
- Custom cameras

## Camera properties

Every camera must support:

- Unique camera reference
- Name
- Manufacturer
- Model
- Camera type
- Image resolution
- Sensor dimensions
- Focal length
- Minimum and maximum focal length
- Horizontal field of view
- Vertical field of view
- Mounting height
- Target height
- Tilt angle
- Direction
- Rotation
- IR range
- White-light range
- Detection range
- Recognition range
- Identification range
- Thermal specifications
- Frame rate
- Codec
- Bitrate
- Power consumption
- IP address
- VLAN
- Connected switch
- Connected port
- NVR
- NVR channel
- Installation notes

## Camera placement

Allow users to:

1. Drag a camera onto a map or floor plan.
2. Rotate its direction using an interactive handle.
3. Adjust its viewing angle.
4. Adjust its viewing distance.
5. Configure mounting height and tilt.
6. Preview its coverage immediately.
7. Move the camera without losing configuration.
8. Duplicate cameras.
9. Link cameras to network equipment.

## Coverage visualisation

Implement transparent coverage overlays.

Support:

- Horizontal viewing cones
- Near and far coverage distances
- Blind zones
- Overlapping coverage
- Obstacle-aware coverage
- Walls blocking visibility
- Day coverage
- Night coverage
- Thermal coverage
- PTZ movement limits
- Panoramic coverage
- Detection zones
- Intrusion zones
- Line-crossing zones

## DORI calculations

Implement configurable pixel-density calculations.

Provide conventional visible-light reference thresholds:

- Detection: 25 pixels per metre
- Observation: 62.5 pixels per metre
- Recognition: 125 pixels per metre
- Identification: 250 pixels per metre

Document the assumptions and calculation methods.

For a rectilinear camera with horizontal field of view:

Scene width =
2 × distance × tan(horizontal field of view / 2)

Horizontal pixel density =
Horizontal resolution / scene width

Use appropriate geometry for camera height, target height, tilt,
projection and lens type.

Do not apply simplified rectilinear formulas indiscriminately to
fisheye, panoramic or multi-sensor devices.

Provide colour-coded DORI overlays with a legend.

Allow engineers to configure thresholds.

## Thermal cameras

Implement separate thermal coverage calculations and manual
manufacturer-rated ranges.

Do not assume that visible-light DORI thresholds accurately
represent thermal analytics performance.

Consider:

- Thermal resolution
- Lens
- Target dimensions
- Target type
- Manufacturer analytics ranges
- Environmental conditions
- Mounting height
- Manufacturer-specified performance

Allow engineers to apply conservative operational range factors
and record field-tested distances.

Clearly label estimated, manufacturer-rated and field-tested values.

Never guarantee security performance based solely on geometry.

## Coverage analysis

Where technically achievable, calculate:

- Total selected site area
- Estimated covered area
- Estimated uncovered area
- Percentage coverage
- Overlap areas
- Uncovered perimeter sections

Avoid counting overlapping areas twice.

Provide separate results for the selected coverage criteria.

---

# V0.6 — ADVANCED NETWORK MAPPER

Inspect and extend the existing network mapper.

Preserve existing diagram functionality, equipment positions,
network colours, connections, cabinet assignments, device details
and PDF exports.

## Network equipment types

Support:

- Internet connections
- Routers
- Managed switches
- Unmanaged switches
- PoE switches
- SFP modules
- Fibre termination boxes
- OLTs
- ONUs
- Wireless access points
- Wireless bridges
- Point-to-point links
- Point-to-multipoint links
- Servers
- Workstations
- Printers
- NVRs
- DVRs
- IP cameras
- IP phones
- PBX systems
- Alarm panels
- Access controllers
- UPS systems
- Batteries
- Solar systems
- Cabinets
- Patch panels
- Custom devices

## Network device properties

Support:

- Device reference
- Hostname
- Manufacturer
- Model
- Serial number
- MAC address
- IP address
- Subnet
- Gateway
- DNS
- VLAN
- Management address
- Firmware version
- Physical location
- Cabinet
- Rack position
- Power source
- Installation date
- Warranty expiry
- Notes

Do not store plaintext device passwords.

## Network connections

Support:

- Ethernet
- PoE
- Fibre
- Wireless
- Coaxial
- Power
- Logical connections
- VPN connections
- Custom connections

Each connection should record:

- Source device
- Source port
- Destination device
- Destination port
- Cable reference
- Cable type
- Measured length
- Installed length
- Link speed
- VLAN information
- Connection status
- Notes

Include automatic cable labels and optional orthogonal routing.

## Port management

Create visual front-panel representations for switches,
patch panels and NVRs.

Display:

- Available ports
- Occupied ports
- Reserved ports
- PoE-enabled ports
- Uplink ports
- SFP ports
- Port speed
- Connected equipment

Prevent accidental duplicate use of exclusive physical ports.

## Cabinet designer

Implement a rack elevation editor supporting:

- Configurable rack height
- Rack units
- Patch panels
- Cable management
- Switches
- Routers
- Servers
- NVRs
- UPS equipment
- Shelves
- Blank panels
- Front and rear views

Prevent overlapping rack equipment.

Calculate used and available rack units.

## IP address management

Implement:

- Subnet management
- CIDR calculations
- VLAN management
- IP address allocation
- Duplicate address detection
- Reserved addresses
- DHCP ranges
- Static addresses
- Available address calculations
- IP address exports

Scope duplicate detection correctly to network and routing domains.

## Engineering warnings

Provide warnings for:

- Duplicate IP addresses
- Missing IP configuration
- Devices without uplinks
- Exceeded PoE budgets
- Exceeded switch capacity
- Incompatible connection types
- Excessive cable runs
- Missing NVR assignments
- Exceeded NVR channel capacity
- Exceeded recording bandwidth
- Missing power sources
- Cabinet capacity problems

Allow legitimate exceptions with documented reasons.

Network validation is based on the documented project model.

Do not introduce unauthorised scanning of customer networks.

---

# V0.7 — ENGINEERING CALCULATORS

Build a central engineering calculation service.

All calculations must have documented formulas, units,
assumptions, validation and automated tests.

## CCTV storage calculator

Inputs:

- Number of cameras
- Individual camera bitrates
- Recording hours per day
- Retention days
- Recording mode
- Estimated recording activity
- Storage overhead
- RAID configuration
- Drive capacity

Outputs:

- Total recording bandwidth
- Daily storage
- Required usable storage
- Estimated raw storage
- Estimated retention
- Required drive quantities

Clearly distinguish decimal and binary storage units.

## PoE calculator

Calculate:

- Maximum available PoE power
- Connected device maximum consumption
- Per-port power limits
- Total consumption
- Configurable safety reserve
- Remaining capacity
- Overload warnings

## Network bandwidth calculator

Calculate:

- Camera recording traffic
- Live viewing traffic
- Remote viewing traffic
- Uplink utilisation
- Configurable bandwidth headroom
- Potential bottlenecks

## Cable calculator

Calculate:

- Measured cable lengths
- Vertical allowances
- Service loops
- Configurable wastage
- Required cable boxes or reels
- Estimated material cost

## Backup power calculator

Calculate estimated:

- Connected load
- Battery energy
- Usable battery energy
- Inverter efficiency
- Depth of discharge
- Backup duration
- Required battery capacity

## Solar planning calculator

Support preliminary estimates for:

- Daily energy consumption
- Solar panel capacity
- Battery capacity
- Days of autonomy
- Peak sun hours
- System losses
- Controller requirements

Clearly identify calculations requiring qualified electrical
engineering verification.

## Wireless link planning

Support:

- GPS coordinates
- Link distance
- Antenna height
- Frequency
- Transmit power
- Antenna gain
- Cable losses
- Free-space path loss
- Estimated received signal
- Fresnel zone
- Configurable fade margin
- Terrain profiles when reliable data is available

Distinguish free-space estimates from verified link performance.

---

# V0.8 — EQUIPMENT LIBRARY, COSTING AND QUOTATIONS

## Central equipment library

Support manufacturers such as:

- Hikvision
- Dahua
- MikroTik
- Ubiquiti
- Mimosa
- Reyee
- Ruijie
- V-SOL
- Yealink
- Fanvil
- Centurion
- Victron
- Generic equipment

Allow custom manufacturers and categories.

Each product supports:

- SKU
- Manufacturer
- Model
- Category
- Description
- Technical specifications
- Product image
- Datasheet
- Supplier
- Supplier product code
- Purchase price
- Selling price
- Default markup
- VAT classification
- Installation time
- Installation cost
- Warranty period
- Price last updated
- Active or discontinued status

Support CSV import and export.

Never invent manufacturer specifications or present sample prices
as verified supplier prices.

## Automatic bill of materials

Generate a BOM from project equipment and measured cable routes.

Automatically group identical products while retaining individual
device references.

Include:

- Equipment
- Cabling
- Connectors
- Mounting brackets
- Junction boxes
- Poles
- Cabinets
- Power supplies
- Batteries
- Consumables
- Labour
- Transport
- Subcontractors
- Additional costs

Support configurable accessory rules.

Example:

Adding an outdoor camera may suggest:

- Junction box
- Mounting bracket
- RJ45 connectors
- Cable
- Installation labour

Allow engineers to approve suggested accessories.

Include client-supplied equipment while excluding its purchase
cost where appropriate.

## Financial calculations

Use South African Rand as the default currency.

Support configurable VAT, with 15% as the initial South African
setting, subject to company configuration and verification.

Calculate:

- Equipment cost
- Labour cost
- Transport cost
- Overheads
- Contingency
- Total project cost
- Selling price excluding VAT
- VAT amount
- Selling price including VAT
- Gross profit
- Gross margin
- Markup percentage
- Actual versus estimated profit

Use decimal-safe monetary calculations.

Do not confuse markup with profit margin.

Markup =
(Selling price - Cost) / Cost × 100

Gross margin =
(Selling price - Cost) / Selling price × 100

Handle zero values safely.

Restrict access to confidential financial information.

## Quotation builder

Generate professional branded quotations containing:

- Company logo and details
- Client details
- Quotation reference
- Revision number
- Issue date
- Expiry date
- Project description
- Scope of work
- Equipment
- Labour
- Optional items
- Discounts
- VAT
- Terms and conditions
- Payment terms
- Acceptance section

Support:

- Draft
- Submitted
- Accepted
- Rejected
- Expired
- Superseded

Preserve immutable issued and accepted quotation snapshots.

Project changes must never silently alter previously issued quotes.

Implement variations and change orders.

---

# V0.85 — PROCUREMENT AND INVENTORY

## Procurement

Generate procurement requirements from approved equipment lists.

Track:

- Required quantities
- Available stock
- Quantities to order
- Supplier
- Purchase order reference
- Ordered quantities
- Received quantities
- Outstanding quantities
- Expected delivery date
- Actual purchase cost

Support multiple suppliers and partial deliveries.

## Inventory

Implement:

- Warehouses
- Stock locations
- Stock movements
- Stock reservations
- Serial numbers
- Barcode and QR code support
- Equipment allocation
- Equipment returns
- Damaged equipment
- Warranty claims
- Stock adjustment history

Prevent duplicate serial number allocation.

Maintain an auditable stock movement history.

Use transactions to avoid inconsistent stock quantities.

---

# V0.9 — FIELD OPERATIONS AND TECHNICIAN WORKFLOWS

Build a mobile-first technician experience.

Provide an installable Progressive Web App where practical.

## Technician dashboard

Display:

- Today's assignments
- Upcoming installations
- Site address
- Navigation link
- Site contact
- Installation drawings
- Assigned equipment
- Outstanding tasks
- Required photographs
- Safety requirements

## Digital job cards

Support:

- Technician details
- Arrival time
- Departure time
- Travel time
- Labour hours
- Equipment installed
- Equipment removed
- Materials used
- Work completed
- Problems encountered
- Additional work
- Customer comments
- Customer signature
- Technician signature

## Installation evidence

Allow technicians to:

- Photograph installed equipment
- Upload before-and-after photographs
- Scan serial numbers
- Record actual cable lengths
- Confirm IP addresses
- Confirm switch ports
- Record mounting height
- Update installation status
- Report defective equipment
- Raise snag items

Link photographs to the relevant project, task and equipment.

## Offline operation

Where practical, support:

- Previously synchronised assigned tasks
- Offline form completion
- Pending photograph uploads
- Local draft storage
- Synchronisation when connectivity returns
- Conflict handling
- Visible synchronisation status

Never report unsynchronised data as successfully uploaded.

Protect locally stored client information and clear appropriate
cached data on logout.

---

# V0.91 — COMMISSIONING AND QUALITY CONTROL

Create configurable commissioning templates.

## CCTV checklist

- Camera installed securely
- Camera labelled
- Correct IP address
- Correct viewing direction
- Focus verified
- Image quality verified
- Day image verified
- Night image verified
- Recording verified
- Playback verified
- Time synchronisation verified
- Analytics configured
- Intrusion detection tested
- Line crossing tested
- Control room event received
- Remote access verified
- Photographic evidence attached

## Network checklist

- Device labelled
- Correct configuration
- IP address verified
- VLAN verified
- Connectivity verified
- Link speed verified
- PoE verified
- Failover tested where applicable
- Configuration backup recorded
- Cabinet documented
- Cable labels verified

## Wireless checklist

- Alignment verified
- Signal levels recorded
- Noise level recorded
- Throughput tested
- Latency tested
- Mounting verified
- Weatherproofing verified

## Snag management

Support:

- Snag description
- Equipment reference
- Photographs
- Severity
- Assigned technician
- Due date
- Resolution
- Verification
- Reopening

Prevent final approval when mandatory commissioning requirements
remain incomplete unless an authorised exception is recorded.

---

# V0.92 — DOCUMENTATION AND HANDOVER

Develop a professional report generation engine.

## Reports

1. Site survey report
2. CCTV coverage drawing
3. Network topology diagram
4. Cabinet elevation drawing
5. IP address register
6. Switch port schedule
7. Cable schedule
8. Equipment register
9. Bill of materials
10. Quotation
11. Purchase order
12. Installation job card
13. Commissioning report
14. Snag report
15. Maintenance report
16. Project profitability report
17. Client handover pack

## Complete handover pack

Allow a project manager to generate a combined PDF containing:

- Branded cover page
- Document revision
- Table of contents
- Project information
- Executive summary
- Scope of work
- Site drawings
- CCTV coverage plans
- Network diagrams
- Rack layouts
- Equipment schedule
- IP address schedule
- Cable schedule
- Installation photographs
- Commissioning results
- Approved outstanding items
- Warranty information
- Maintenance recommendations
- Client acceptance certificate
- Signatures

Support A4 and A3 where appropriate.

Support landscape and portrait orientation.

Ensure drawings are legible, scaled and correctly positioned.

Include drawing legends, scale references, revision information,
page numbers and company branding.

Exclude internal costing and confidential information from customer
documents by default.

Allow document preview before export.

---

# V0.93 — MAINTENANCE AND ASSET MANAGEMENT

Convert completed project equipment into installed site assets
without duplicating physical equipment records.

Track:

- Asset reference
- Manufacturer
- Model
- Serial number
- Installation date
- Warranty expiry
- Installation project
- Physical location
- Current operational status
- Service history
- Repair history
- Replacement history
- Next maintenance date

Support:

- Preventative maintenance
- Recurring inspections
- Service contracts
- Fault reports
- Call-outs
- Service level targets
- Warranty reminders
- Maintenance checklists
- Service reports

Allow a new project to reference infrastructure installed during
an earlier project.

Preserve historical diagrams and approved handover records.

---

# V0.94 — MULTI-COMPANY SAAS ARCHITECTURE

Prepare Nordx for commercial subscription-based operation.

## Roles

Super Administrator:

- Platform-wide administration
- Company management
- Subscription configuration
- Feature management
- Platform reporting

Company Administrator:

- Company settings
- Users
- Teams
- Permissions
- Branding
- Company equipment library

Project Manager:

- Project management
- Team allocation
- Costing
- Approvals
- Reporting

Engineer:

- Site surveys
- Drawings
- Equipment
- Technical calculations
- Commissioning

Sales Representative:

- Clients
- Opportunities
- Quotations

Technician:

- Assigned installations
- Assigned tasks
- Job cards
- Installation evidence

Store Manager:

- Stock
- Procurement
- Equipment allocation

Client:

- Explicitly shared projects
- Approved progress
- Approved documentation
- Quotation acceptance
- Handover acceptance
- Service requests

Implement granular server-side permissions.

## Tenant isolation

Every company must have isolated business data.

Never rely solely on hidden interface controls for security.

Verify company ownership and permissions for every applicable
request, document, export, upload and database operation.

Include automated cross-company isolation tests.

## Subscription readiness

Support configurable plans such as:

- Starter
- Professional
- Business
- Enterprise

Allow configuration of:

- User limits
- Active project limits
- Storage quotas
- Available features
- Trial periods
- Subscription status
- Renewal dates

Feature entitlements must be enforced server-side.

Do not activate live billing, purchase external services or charge
customers without explicit authorisation.

---

# V0.95 — CLIENT PORTAL AND NOTIFICATIONS

Create a secure client-facing portal.

Allow clients to:

- View explicitly shared projects
- View project progress
- Access approved drawings
- Review quotations
- Accept or reject quotations
- Review approved photographs
- Download handover packs
- Submit service requests
- Confirm project completion

Do not expose internal notes, purchase prices, profit margins,
unapproved drawings or unrelated client information.

## Notifications

Support:

- In-app notifications
- Configurable email notifications
- Task assignments
- Approaching deadlines
- Project status changes
- Quotation decisions
- Equipment delivery reminders
- Maintenance reminders
- Warranty expiry reminders

Use a test or preview mode for external communications.

Do not send real customer communications without authorisation.

---

# V0.96 — DESIGN REVISIONS AND COLLABORATION

Implement:

- Drawing revision history
- Named design versions
- Draft and approved drawings
- As-designed drawings
- As-built drawings
- Change descriptions
- Revision comparison
- User attribution
- Timestamped activity history
- Comments attached to drawing objects
- Approval workflow
- Restore previous revision
- Concurrent editing protection

Prevent one user from silently overwriting another user's changes.

Use optimistic locking or another reliable concurrency mechanism.

Ensure autosave does not destroy approved revisions.

---

# V0.97 — SECURITY AND RELIABILITY

Implement and verify:

- Secure authentication
- Secure password hashing
- Secure sessions
- Role-based authorisation
- CSRF protection
- Server-side validation
- Parameterised database queries
- Output escaping
- Appropriate security headers
- Authentication rate limiting
- Secure file uploads
- File size limits
- Authorised file downloads
- Secure password reset
- Audit logging
- Environment variable validation
- Safe error handling
- Database transaction integrity
- Backup procedures
- Recovery procedures

Use established, maintained security libraries.

Do not expose passwords, API keys, tokens or database connection
strings in logs, the repository or generated reports.

Review privacy requirements relevant to South African customers,
including POPIA considerations.

Support appropriate personal data retention and access controls.

Document any legal or compliance decisions requiring professional
review.

Do not claim formal legal compliance without verification.

---

# V0.98 — PERFORMANCE AND USER EXPERIENCE

Optimise for realistic technical projects.

Use representative test projects containing:

- 500 CCTV cameras
- 100 network switches
- 2,000 network connections
- Multiple buildings
- Multiple floor plans
- Thousands of equipment records
- Large collections of photographs

Measure performance before and after optimisation.

Consider:

- Database indexing
- Pagination
- Lazy loading
- Efficient canvas rendering
- Viewport culling
- Spatial indexing
- Efficient geometry calculations
- Background processing
- Debounced autosave
- Image compression
- Thumbnail generation
- Efficient PDF rendering

Avoid re-rendering complete drawings unnecessarily.

Set measurable performance targets and record the test environment.

Do not claim performance results without running the relevant tests.

---

# V0.99 — COMPLETE QUALITY ASSURANCE

Develop automated tests covering:

## Unit tests

- CCTV field of view
- Pixel density
- Camera coverage
- Cable measurements
- IP calculations
- PoE calculations
- Storage calculations
- Battery calculations
- Financial calculations
- VAT calculations
- Task progress
- Equipment aggregation

## Integration tests

- Authentication
- Permissions
- Company isolation
- Client creation
- Site creation
- Project creation
- Drawing persistence
- Equipment relationships
- Network connections
- BOM generation
- Quotation revisions
- Stock allocation
- Commissioning
- Document generation
- Database migrations
- Backup and recovery procedures

## Browser tests

Use Playwright or a suitable equivalent.

Test:

- Desktop layouts
- Mobile layouts
- Login
- Project creation
- Map interaction
- Device placement
- Camera rotation
- Coverage updates
- Drawing save and reload
- Network connections
- Equipment editing
- Quotation generation
- Technician forms
- PDF downloads
- Access restrictions

Capture screenshots of major workflows.

Inspect screenshots for:

- Overlapping elements
- Poor spacing
- Clipped text
- Broken layouts
- Unreadable labels
- Incorrect colours
- Missing icons
- Drawing alignment problems
- Mobile usability

Correct identified issues.

Run tests against dedicated development and test databases.

Never run destructive tests against production.

---

# 8. MANDATORY REAL-WORLD ACCEPTANCE PROJECT

Create an optional demonstration project using fictional client data.

Project name:
Nordx Solar Farm Perimeter Security

Site:

- 100 m × 100 m solar farm
- Two thermal cameras
- One client-supplied PTZ
- One 180-degree overview camera
- One PoE switch
- One 16-channel NVR
- One router
- One equipment cabinet
- Backup power
- Perimeter fencing
- Cable routes

Example equipment costs excluding VAT:

- Thermal camera 1: R7,500
- Thermal camera 2: R7,500
- PTZ: Client supplied
- 180-degree camera: R3,800
- PoE switch: R850
- NVR: R3,500
- Consumables: R1,200

Expected subtotal for these specified items:
R24,350 excluding VAT.

Additional equipment and labour must be priced separately,
or explicitly marked as unpriced.

Example contract reference value:
R45,000

Clearly configure whether the contract value includes or excludes
VAT before calculating profitability.

Use this project to validate the complete workflow:

1. Create client.
2. Create site.
3. Create project.
4. Upload or create site plan.
5. Calibrate dimensions.
6. Draw perimeter.
7. Place cameras.
8. Configure camera coverage.
9. Identify possible coverage gaps.
10. Draw cable routes.
11. Create network topology.
12. Assign switch ports.
13. Allocate IP addresses.
14. Calculate PoE requirements.
15. Calculate NVR storage.
16. Generate equipment list.
17. Generate bill of materials.
18. Calculate project costs.
19. Generate quotation.
20. Record simulated acceptance.
21. Generate procurement requirements.
22. Assign installation tasks.
23. Complete simulated technician job cards.
24. Complete commissioning records.
25. Resolve snag items.
26. Generate handover documentation.
27. Create installed asset register.
28. Schedule maintenance.

Do not assume the proposed camera arrangement provides complete
verified perimeter coverage.

The software must identify limitations and permit engineering review.

Demonstration data must be clearly identified and must never be
automatically inserted into production.

---

# 9. RAILWAY DEPLOYMENT REQUIREMENTS

Maintain compatibility with Railway.

Verify:

- Production start command
- PostgreSQL connectivity
- Environment variables
- Database migrations
- Session persistence
- Persistent file storage
- Upload directories
- Health checks
- Graceful shutdown
- Error logging
- Restart behaviour
- Dependency installation
- Build process
- Backup strategy
- Rollback procedure

Do not depend on temporary container storage for permanent
customer documents or photographs.

Support configurable persistent storage or object storage.

Maintain an accurate .env.example without real credentials.

Document all required Railway configuration.

Do not deploy directly to production, reset production databases,
modify production credentials or perform irreversible production
operations without explicit authorisation.

Prepare and verify the release in a safe development environment.

---

# 12. V1.0 DEFINITION OF DONE

Nordx Network Mapper may only be marked V1.0 ready when:

- Existing functionality remains operational.
- Project management is functional.
- Clients and sites are functional.
- Tasks and scheduling are functional.
- Interactive site planning is functional.
- CCTV coverage planning is functional.
- Network topology is functional.
- Engineering calculations are tested.
- Equipment is shared across modules.
- Automatic BOM generation is functional.
- Quotations are functional.
- Procurement is functional.
- Inventory is functional.
- Technician workflows are functional.
- Commissioning is functional.
- Handover documentation is functional.
- Asset management is functional.
- Maintenance management is functional.
- Company isolation is verified.
- Role permissions are verified.
- Critical workflows have automated tests.
- Existing data has a safe migration path.
- No known critical defects remain.
- Railway deployment requirements are documented.
- The real-world acceptance project has been exercised.
- User documentation is complete.
- Remaining physical verification requirements are identified.

Distinguish clearly between:

IMPLEMENTED
AUTOMATED TESTS PASSED
MANUALLY VERIFIED
PHYSICAL VERIFICATION REQUIRED
BLOCKED
NOT IMPLEMENTED

Do not declare production readiness based on code compilation alone.

---

