/**
 * Generates a URL-friendly slug from a given title
 * @param title - The title to convert to a slug
 * @returns A slugified version of the title
 */
export function generateSlug(title: string): string {
  return (
    title
      .toLowerCase()
      .trim()
      // Replace spaces with hyphens
      .replace(/\s+/g, '-')
      // Remove accents and special characters
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Remove non-alphanumeric characters except hyphens
      .replace(/[^a-z0-9-]/g, '')
      // Replace multiple hyphens with single hyphen
      .replace(/-+/g, '-')
      // Remove leading and trailing hyphens
      .replace(/^-+|-+$/g, '')
  );
}

/**
 * Generates a unique slug by appending a timestamp if needed
 * @param title - The title to convert to a slug
 * @param existingSlug - An existing slug to check against
 * @returns A unique slug
 */
export function generateUniqueSlug(
  title: string,
  existingSlug?: string,
): string {
  const baseSlug = generateSlug(title);

  if (!existingSlug || existingSlug === baseSlug) {
    return baseSlug;
  }

  // If slug exists, append timestamp
  const timestamp = Date.now();
  return `${baseSlug}-${timestamp}`;
}
