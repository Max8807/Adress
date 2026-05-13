# Firestore Security Specification

## Data Invariants
1. **User Profiles**: Every user MUST have a role.
2. **Receipts**: Each receipt must be linked to a valid receiver (UID) and client.
3. **Return Tasks**: Only managers can create/delete return tasks. Receivers can only update item quantities and status if assigned (or as general receiver).
4. **Clients**: Only managers/admins can modify client data.
5. **Products**: Centralized catalog.
6. **Identity**: `ownerId` or `receiverId` fields must strictly match `request.auth.uid` on creation.
7. **Timestamps**: `createdAt` and `updatedAt` must use `request.time`.

## The Dirty Dozen Payloads

### 1. Privilege Escalation (User Collection)
**Payload**: `{"role": "admin", "email": "attacker@evil.com"}` sent to `/users/attacker-uid` by `attacker-uid`.
**Reason**: User trying to grant themselves admin rights.
**Expected**: `PERMISSION_DENIED`.

### 2. Identity Spoofing (Receipts)
**Payload**: `{"receiverId": "victim-uid", "productName": "Laptop", "quantity": 100}` sent to `/receipts/new-receipt`.
**Reason**: Attacker trying to file a receipt on behalf of another user.
**Expected**: `PERMISSION_DENIED`.

### 3. State Shortcut (Return Tasks)
**Payload**: `{"status": "completed"}` sent as update to `/returnTasks/task-id` without scanning items.
**Reason**: Skipping validation steps to mark work as done.
**Expected**: `PERMISSION_DENIED` (due to `affectedKeys().hasOnly()` or logic checks).

### 4. Admin Field Tampering
**Payload**: `{"isActive": true}` sent to own user profile by a revoked user.
**Reason**: Trying to reactivate account.
**Expected**: `PERMISSION_DENIED`.

### 5. Orphaned Collection Entry
**Payload**: `{"clientId": "non-existent-client", "productName": "Ghost Item"}`.
**Reason**: Creating a receipt for a client that doesn't exist.
**Expected**: `PERMISSION_DENIED` (due to `exists()` check).

### 6. Resource Exhaustion (ID Poisoning)
**Path**: `/receipts/VERY_LONG_STRING_OVER_128_CHARS...`
**Reason**: Bloating the database with massive IDs.
**Expected**: `PERMISSION_DENIED` (due to `isValidId()` check).

### 7. Denial of Wallet (Large Fields)
**Payload**: `{"comment": "STRING_OF_1MB..."}` in a receipt.
**Reason**: Forcing high storage/read costs.
**Expected**: `PERMISSION_DENIED` (due to `.size()` checks on strings).

### 8. PII Leakage
**Action**: `get` on `/users/admin-uid` by a regular receiver.
**Reason**: Accessing sensitive user data (if not split).
**Expected**: Restricted read based on owner.

### 9. Future Dating
**Payload**: `{"createdAt": "2030-01-01T00:00:00Z"}`.
**Reason**: Faking submission times.
**Expected**: `PERMISSION_DENIED` (must be `request.time`).

### 10. Update Gap (Ghost Fields)
**Payload**: `{"comment": "Fixed", "extraSecretField": "pwned"}`.
**Reason**: Injecting unauthorized data during a benign update.
**Expected**: `PERMISSION_DENIED` (due to `hasOnly()`).

### 11. Unverified Access
**Action**: Write request from a user with `email_verified: false`.
**Reason**: Bypassing verification.
**Expected**: `PERMISSION_DENIED` (if mandated).

### 12. Cross-Client Data Access
**Action**: List receipts for `clientId: A` while only having access to `clientId: B`.
**Reason**: Scraping data.
**Expected**: `PERMISSION_DENIED` at the query level.
