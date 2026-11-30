import { PartialType } from '@nestjs/mapped-types';
import { CreateIdentityDocumentDto } from './create-doc.dto.js';

export class UpdateIdentityDocumentDto extends PartialType(
  CreateIdentityDocumentDto,
) {}