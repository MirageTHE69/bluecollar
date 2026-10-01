import type { FormError } from "@/lib/validation";

/** Worker-facing text. Hindi (hi.ts) must provide every key defined here. */
export const en = {
  common: {
    logIn: "Log in",
    logOut: "Log out",
    home: "Home",
    optional: "Optional",
    other: "Other",
  },
  signup: {
    eyebrow: "FIND WORK · TAKES 2 MINUTES",
    title: "Register and get seen by employers.",
    lede: "No CV needed. Tap what fits you.",
    hiringLink: "Hiring? Register here",
    haveAccount: "Already registered?",
    fullName: "Full name",
    mobile: "Mobile number",
    email: "Email",
    password: "Password",
    passwordHint: "At least 8 characters. You will use it to log in.",
    skill: "Your skill (pick one or more)",
    moreWork: "Other kinds of work",
    chooseSector: "Choose a type of work",
    experience: "Experience",
    city: "City",
    idTitle: "ID or driving licence",
    idBody:
      "This is how we verify you. It's what gets you seen by employers faster. Employers see that your ID was checked, not the document itself.",
    upload: "Upload photo or PDF",
    submit: "Register",
    submitting: "Registering…",
    uploading: "Uploading your document…",
    termsBefore: "By registering you agree to the",
    workerTerms: "Worker Terms",
    and: "and",
    privacy: "Privacy Policy",
    uploadFailed: "You are registered, but the document did not upload. You can add it from your home screen.",
  },
  experience: {
    fresher: "Fresher",
    "1_3": "1–3 yrs",
    "3_plus": "3+ yrs",
  },
  cities: {
    Ahmedabad: "Ahmedabad",
    Vadodara: "Vadodara",
    Other: "Other",
  } as Record<string, string>,
  /** Role names are stored in English; translated here where we have a translation. */
  roles: {} as Record<string, string>,
  home: {
    eyebrow: "YOUR PROFILE",
    hello: "Hello,",
    status: {
      pending: {
        title: "Verification in progress.",
        body: "Our team will call you on your mobile number to confirm your skill. Keep your ID or licence ready.",
      },
      approved: {
        title: "You are verified.",
        body: "Employers can now see your profile. Jobs that match your skill will appear here soon.",
      },
      rejected: {
        title: "We could not verify you yet.",
        body: "Please contact our team so we can check your details again.",
      },
    },
    checksTitle: "Your checks",
    checks: {
      id_check: "ID checked",
      skill_check: "Skill confirmed",
      reference_check: "Reference checked",
    },
    checkStatus: {
      not_started: "Not started",
      pending: "In progress",
      passed: "Passed",
      failed: "Not passed",
    },
    detailsTitle: "Your details",
    skills: "Skills",
    docsTitle: "Your documents",
    noDocs: "No document uploaded yet. Uploading your ID or licence gets you verified faster.",
    docStatus: {
      pending: "Under review",
      approved: "Accepted",
      rejected: "Not accepted",
    },
    docKind: {
      id_proof: "ID proof",
      driving_licence: "Driving licence",
      other: "Document",
    },
    addDoc: "Upload ID or licence",
    uploaded: "Uploaded. Our team will review it.",
  },
  errors: {
    REQUIRED: "Please fill in every field.",
    EMAIL_INVALID: "That email address does not look right.",
    PASSWORD_SHORT: "The password must be at least 8 characters.",
    INVALID_PHONE: "Enter a 10-digit mobile number.",
    PHONE_IN_USE: "This mobile number is already registered. Try logging in.",
    EMAIL_IN_USE: "This email is already registered. Try logging in.",
    PICK_SKILL: "Pick at least one skill.",
    PICK_EXPERIENCE: "Pick your experience.",
    PICK_CITY: "Pick your city.",
    WRONG_LOGIN: "The email or password is not correct.",
    NOT_CONFIGURED: "Registration is not open yet. Please try again later.",
    UNKNOWN: "Something went wrong. Please try again.",
  } satisfies Record<FormError, string>,
  upload: {
    tooBig: "The file is larger than 5 MB. Please choose a smaller one.",
    wrongType: "Please choose a photo (JPG, PNG) or a PDF.",
    failed: "The upload did not work. Please try again.",
  },
};

export type Dictionary = typeof en;
