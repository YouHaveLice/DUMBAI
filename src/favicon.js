// Favicon setup: keep the original APNG URL untouched.
// Canvas drawImage() samples only a still image frame in many browsers,
// so it cannot be used as a reliable APNG frame extractor.
// Browsers with animated-PNG favicon support can play the APNG natively;
// browsers without it display the APNG's first frame as the correct icon.
