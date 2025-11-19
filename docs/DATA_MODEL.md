# Data Model

All application data is stored under the `chamaLiteDataV1` key in `localStorage`.

```json
{
  "version": 1,
  "lastUpdated": "2025-11-19T13:51:00.000Z",
  "chamas": [
    {
      "id": "chama_1732020660000",
      "name": "Imarika Savings",
      "description": "Saturday welfare contributions",
      "contributionFrequency": "Weekly",
      "members": [
        {
          "id": "member_1732020660500",
          "name": "Amina W.",
          "phone": "+254700000001",
          "joinedDate": "2025-01-05"
        }
      ],
      "contributions": [
        {
          "id": "contrib_1732020660600",
          "memberId": "member_1732020660500",
          "amount": 1500,
          "date": "2025-02-01",
          "note": "January cycle"
        }
      ],
      "loans": [
        {
          "id": "loan_1732020660700",
          "memberId": "member_1732020660500",
          "amount": 5000,
          "interestRate": 5,
          "dateIssued": "2025-02-10",
          "status": "outstanding",
          "repaidDate": null
        }
      ]
    }
  ]
}
```

## Field Notes
- **IDs**: String identifiers prefixed by type (`chama_`, `member_`, etc.) plus a timestamp for uniqueness. This keeps creation simple without external libraries.
- **version**: Allows future migrations when the schema evolves.
- **lastUpdated**: ISO timestamp updated whenever `saveState` writes to `localStorage`.
- **members**: Optional `phone` and `joinedDate`; frontend ensures `name` is required.
- **contributions**: Captures `memberId`, numeric `amount`, ISO `date`, and optional `note`.
- **loans**: Includes `interestRate` (percentage number) for display only, `status` (`outstanding` or `repaid`), and optional `repaidDate` once settled.

## Derived Values
- Totals (contributions, loans, members) are computed on the fly from arrays to keep storage normalized.
- Reports aggregate contributions/loans per member using reducer helpers before rendering.

## Import/Export Expectations
- Export downloads the entire object as formatted JSON.
- Import expects the same structure; the app validates required keys and replaces the stored state after user confirmation.
