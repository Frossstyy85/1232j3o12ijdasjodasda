export const reports = [
  {
    id: "RPT-1001",
    subject: "Login issue",
    description: "User cannot sign in after resetting their password.",
    category: "Technical",
    status: "Open",
    created: "2026-06-08",
    files: [
      {
        name: "login-error.txt",
        type: "text/plain",
        content: "Login error screenshot notes for RPT-1001.",
      },
    ],
  },
  {
    id: "RPT-1002",
    subject: "Invoice question",
    description: "Customer needs help understanding a recent invoice.",
    category: "Billing",
    status: "Pending",
    created: "2026-06-07",
    files: [
      {
        name: "invoice-question.txt",
        type: "text/plain",
        content: "Invoice question attachment for RPT-1002.",
      },
    ],
  },
  {
    id: "RPT-1003",
    subject: "Update account email",
    description: "Customer requested an email address update.",
    category: "Account",
    status: "Closed",
    created: "2026-06-05",
    files: [],
  },
];
