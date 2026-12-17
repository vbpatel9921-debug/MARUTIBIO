/**
 * Security Rules Verification Suite (Phase 0 Blueprint)
 * Verifies that all Dirty Dozen adversarial payloads are rejected by firestore.rules.
 * Run against Firebase Emulator Suite when available.
 */
export const DIRTY_DOZEN_CASES = [
  { name: '01_anonymous_product_write', collection: 'products', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: '02_non_admin_product_delete', collection: 'products', operation: 'delete', expected: 'PERMISSION_DENIED' },
  { name: '03_enquiry_shadow_field_injection', collection: 'enquiries', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: '04_enquiry_status_shortcut', collection: 'enquiries', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: '05_enquiry_timestamp_forgery', collection: 'enquiries', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: '06_non_admin_enquiry_list', collection: 'enquiries', operation: 'list', expected: 'PERMISSION_DENIED' },
  { name: '07_non_admin_enquiry_get', collection: 'enquiries', operation: 'get', expected: 'PERMISSION_DENIED' },
  { name: '08_product_id_poisoning', collection: 'products', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: '09_unbounded_specs_array', collection: 'products', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: '10_unverified_email_spoof', collection: 'site_settings', operation: 'update', expected: 'PERMISSION_DENIED' },
  { name: '11_self_assigned_admin_role', collection: 'admins', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: '12_immutable_createdAt_tamper', collection: 'enquiries', operation: 'update', expected: 'PERMISSION_DENIED' }
] as const;
