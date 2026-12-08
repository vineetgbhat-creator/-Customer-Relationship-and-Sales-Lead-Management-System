import { FormGroup } from '@angular/forms';

/** Friendly field-level message for a reactive-form control (null when the field is valid / untouched). */
export function fieldError(form: FormGroup, name: string, patternMsg = 'Invalid format'): string | null {
  const c = form.get(name);
  if (!c || !c.errors || !(c.touched || c.dirty)) return null;
  const e = c.errors;
  if (e['server']) return e['server'];
  if (e['required']) return 'This field is required';
  if (e['email']) return 'Enter a valid email address';
  if (e['minlength']) return `Minimum ${e['minlength'].requiredLength} characters`;
  if (e['maxlength']) return `Maximum ${e['maxlength'].requiredLength} characters`;
  if (e['pattern']) return patternMsg;
  if (e['min']) return `Must be at least ${e['min'].min}`;
  if (e['max']) return `Must be at most ${e['max'].max}`;
  return 'Invalid value';
}

/** Turn an HttpErrorResponse from Spring Boot into one message; copy field errors onto the form. */
export function handleServerError(err: any, form?: FormGroup): string {
  const body = err?.error;
  if (body?.fieldErrors && form) {
    Object.entries<string>(body.fieldErrors).forEach(([field, msg]) => {
      const key = field === 'company' ? 'companyId' : field === 'lead' ? 'leadId' : field;
      const ctrl = form.get(key);
      if (ctrl) { ctrl.setErrors({ server: msg }); ctrl.markAsTouched(); }
    });
    return 'Please correct the highlighted fields.';
  }
  if (body?.message) return body.message;
  if (err?.status === 0) return 'Cannot reach the server. Is the Spring Boot API running on port 8080?';
  return 'Unexpected error. Please try again.';
}

export function todayStr(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
