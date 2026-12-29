# Hermes Agent — 140-Topic Software Engineering Knowledge Base

Purpose: a structured learning and reference roadmap for the user's Hermes Agent.

Important: this file is an index/learning plan, not model training. The agent should use trusted documentation, examples, tests and project context when answering; it must not claim mastery merely because a topic appears here.

## Agent operating instructions
- Treat each topic as a learning and engineering domain.
- For explanations, give a concise definition, why it matters, a practical example, common mistakes and a short exercise.
- For implementation tasks, inspect the project and its existing conventions before changing files.
- Prefer secure, maintainable, tested solutions; explain assumptions and verify changes.
- Do not expose secrets. Do not run destructive commands, publish releases, or make irreversible remote changes without explicit approval.
- When uncertain or when information may have changed, consult authoritative current documentation.
- Track progress per topic in a separate progress file; do not mark a topic complete without evidence of learning or a verified practical task.

## Topic index

### 1. Data Structures & Algorithms (DSA)
1. Big-O time and space complexity
2. Arrays and dynamic arrays
3. Strings and string manipulation
4. Hash tables and hash maps
5. Sets and frequency counting
6. Two-pointer technique
7. Sliding-window technique
8. Prefix sums and difference arrays
9. Linked lists
10. Stacks and monotonic stacks
11. Queues and deques
12. Binary trees and tree traversals
13. Binary search trees
14. Heaps and priority queues
15. Graphs and graph representations
16. Breadth-first search (BFS)
17. Depth-first search (DFS)
18. Sorting and searching algorithms
19. Recursion and backtracking
20. Dynamic programming and greedy algorithms

### 2. System Design
1. Functional and non-functional requirements
2. Capacity estimation and back-of-the-envelope calculations
3. Latency, throughput, availability and reliability
4. Horizontal and vertical scaling
5. Load balancing
6. Caching strategies and cache invalidation
7. Database selection and data modeling
8. Database indexing and query performance
9. Replication and read replicas
10. Sharding and partitioning
11. Consistency models and CAP theorem
12. Transactions and distributed transactions
13. Message queues and event-driven architecture
14. Rate limiting and throttling
15. API gateways and service discovery
16. CDNs and edge delivery
17. Fault tolerance, retries and circuit breakers
18. Observability: logs, metrics and traces
19. High availability and disaster recovery
20. Designing a URL shortener, feed or chat system

### 3. SQL & Databases
1. Relational database fundamentals
2. Tables, rows, columns and data types
3. Primary keys and foreign keys
4. Constraints and referential integrity
5. SELECT, WHERE and ORDER BY
6. INSERT, UPDATE and DELETE
7. Joins: INNER, LEFT, RIGHT and FULL
8. GROUP BY and aggregate functions
9. HAVING and subqueries
10. Common table expressions (CTEs)
11. Window functions
12. Indexes and index trade-offs
13. Query plans and EXPLAIN
14. Normalization: 1NF, 2NF and 3NF
15. Transactions and ACID properties
16. Isolation levels and locking
17. Deadlocks and concurrency control
18. Views and materialized views
19. Backups, restore and migrations
20. NoSQL models and when to use them

### 4. APIs & Backend Engineering
1. Client-server architecture and HTTP fundamentals
2. HTTP methods, status codes and headers
3. REST API principles and resource design
4. JSON serialization and validation
5. API versioning and backward compatibility
6. Authentication: sessions and tokens
7. Authorization: roles and permissions
8. OAuth 2.0 and OpenID Connect concepts
9. API keys and secure secret handling
10. Pagination, filtering and sorting
11. Input validation and error handling
12. Idempotency and safe retries
13. Rate limiting and quotas
14. File uploads and downloads
15. Webhooks and signature verification
16. WebSockets and real-time communication
17. API documentation with OpenAPI
18. Unit and integration testing for APIs
19. Logging, tracing and API monitoring
20. Backend security: injection, CORS and CSRF

### 5. Microservices & Distributed Systems
1. Monoliths versus microservices
2. Service boundaries and domain-driven design
3. Bounded contexts and domain modeling
4. Synchronous versus asynchronous communication
5. Service-to-service authentication
6. API gateway patterns
7. Service discovery and configuration
8. Message brokers and pub/sub
9. Event-driven architecture
10. Event schemas and schema evolution
11. Saga pattern and distributed workflows
12. Outbox and inbox patterns
13. Eventual consistency
14. Distributed locks and coordination
15. Idempotent consumers and deduplication
16. Retries, timeouts and circuit breakers
17. Bulkheads and backpressure
18. Containerization with Docker
19. Orchestration concepts with Kubernetes
20. Distributed tracing and production operations

### 6. Computer Networks
1. OSI and TCP/IP models
2. Ethernet, MAC addresses and switching
3. IPv4 and IPv6 addressing
4. Subnet masks and CIDR
5. ARP and neighbor discovery
6. DNS resolution
7. DHCP and address assignment
8. TCP connection lifecycle
9. UDP and transport trade-offs
10. Ports and sockets
11. HTTP/1.1, HTTP/2 and HTTP/3
12. TLS and HTTPS
13. Routing and default gateways
14. NAT and port forwarding
15. Firewalls and network security groups
16. Proxies and reverse proxies
17. VPN fundamentals
18. WebSockets and persistent connections
19. Packet capture and troubleshooting
20. Network latency, loss and performance testing

### 7. Linux & Operating Systems
1. Linux filesystem hierarchy
2. Terminal navigation and core commands
3. Files, permissions and ownership
4. Users, groups and sudo
5. Processes, signals and job control
6. Services and systemd
7. Package managers and software installation
8. Environment variables and shell configuration
9. Bash scripting fundamentals
10. Text processing: grep, sed, awk and find
11. SSH keys and secure remote access
12. Networking commands: ip, ss, curl and dig
13. Logs and journalctl
14. Disk, memory and CPU monitoring
15. Filesystems, mounts and storage
16. Scheduling with cron and timers
17. Process troubleshooting and resource limits
18. Containers and namespaces fundamentals
19. Linux security, updates and hardening
20. Backups, recovery and server maintenance

## Suggested use
1. Start with a short diagnostic to identify the user's current level.
2. Teach one topic at a time, moving from fundamentals to practical work.
3. Use small coding exercises and tests for DSA, SQL, APIs and Linux.
4. Use architecture diagrams and trade-off discussions for system design and microservices.
5. Keep a progress log with: topic, status (not started / learning / practiced / verified), evidence, and next step.
6. For production work, prioritize the user's actual project requirements over this generic roadmap.