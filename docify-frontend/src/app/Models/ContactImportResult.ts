import { Contact } from './Contact';

export interface ContactImportResult {
    contact: Contact;
    alreadyExists: boolean;
}
