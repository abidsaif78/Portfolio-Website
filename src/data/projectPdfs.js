// Downloadable PDFs per project id, served from public/pdfs.
export const PROJECT_PDFS = {
  "10": [
    {
      "label": "Brand Guidelines",
      "file": "atlantis-tech-brand-guidelines.pdf"
    }
  ],
  "11": [
    {
      "label": "Brand Guidelines",
      "file": "seven-oceans-brand-presentation-v2.pdf"
    }
  ],
  "12": [
    {
      "label": "Brand Guidelines",
      "file": "khaalis-brand-guidelines.pdf"
    }
  ],
  "13": [
    {
      "label": "Brand Guidelines",
      "file": "halfur-tech-brand-guidelines-detailed.pdf"
    },
    {
      "label": "Arabic (RTL)",
      "file": "halfur-tech-brand-guidelines-arabic-rtl.pdf"
    }
  ],
  "14": [
    {
      "label": "Brand Guidelines",
      "file": "trilink-brand-guidelines.pdf"
    },
    {
      "label": "Presentation",
      "file": "trilink-internet-presentation.pdf"
    }
  ],
  "15": [
    {
      "label": "Brand Guidelines",
      "file": "ramc-events-arabia-brand-guidelines.pdf"
    }
  ],
  "16": [
    {
      "label": "Brand Guidelines",
      "file": "atlantis-rcm-brand-guidelines-redesign-v6.pdf"
    }
  ],
  "17": [
    {
      "label": "Brand Guidelines",
      "file": "cable-internet-usa-brand-guidelines.pdf"
    }
  ],
  "18": [
    {
      "label": "Brand Guidelines",
      "file": "marcha-marlo-brand-identity.pdf"
    }
  ],
  "36": [
    {
      "label": "Brand Guidelines",
      "file": "benchmark-school-system-brand-guidelines.pdf"
    }
  ],
  "37": [
    {
      "label": "Brand Guidelines",
      "file": "fpb-brand-guidelines.pdf"
    }
  ],
  "39": [
    {
      "label": "Brand Guidelines",
      "file": "third-wave-redesign.pdf"
    }
  ],
  "42": [
    {
      "label": "Brand Guidelines",
      "file": "pia-brand-guidelines-v4.pdf"
    }
  ],
  "43": [
    {
      "label": "Brand Guidelines",
      "file": "century21-brand-guidelines-alliance-detailed.pdf"
    }
  ],
  "44": [
    {
      "label": "Brand Guidelines",
      "file": "the-grid-brand-guidelines.pdf"
    },
    {
      "label": "Luxury Identity",
      "file": "the-grid-brand-identity-luxury-detailed.pdf"
    }
  ],
  "02": [
    {
      "label": "Brand Guidelines",
      "file": "revivee-brand-guidelines.pdf"
    }
  ],
  "03": [
    {
      "label": "Brand Guidelines",
      "file": "bfare-brand-guidelines.pdf"
    },
    {
      "label": "Case Study",
      "file": "bfare-case-study-v2.pdf"
    },
    {
      "label": "Presentation",
      "file": "bfare-presentation-v2.pdf"
    }
  ],
  "04": [
    {
      "label": "Brand Guidelines",
      "file": "kulud-brand-guidelines.pdf"
    }
  ],
  "05": [
    {
      "label": "Brand Guidelines",
      "file": "glowjoin-brand-guidelines.pdf"
    }
  ],
  "06": [
    {
      "label": "Brand Guidelines",
      "file": "ridingpink-brand-guidelines.pdf"
    }
  ],
  "07": [
    {
      "label": "Brand Guidelines",
      "file": "rai-app-brand-guidelines-v2.pdf"
    }
  ],
  "08": [
    {
      "label": "Brand Guidelines",
      "file": "pacha-brand-guidelines.pdf"
    }
  ],
  "09": [
    {
      "label": "Brand Guidelines",
      "file": "khuld-brand-guidelines.pdf"
    }
  ]
};

export const pdfsFor = project => PROJECT_PDFS[project.id] || [];
