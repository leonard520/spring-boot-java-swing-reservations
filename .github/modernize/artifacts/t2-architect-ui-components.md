# UI Components & Patterns

## Navigation Hierarchy

```
MainMenuFrame (JFrame)
    ├── [Forms] → FormsFrame (JFrame)
    │       ├── [Clients] → ClientFrame
    │       ├── [Addresses] → AddressTableFrame
    │       ├── [Reservations] → ReservationTableFrame
    │       ├── [Reservation Statuses] → ReservationStatusTableFrame
    │       ├── [Payments] → PaymentTableFrame
    │       ├── [Payment Methods] → PaymentMethodTableFrame
    │       ├── [Rooms] → RoomTableFrame
    │       ├── [Room Types] → RoomTypeTableFrame
    │       ├── [Room Statuses] → RoomStatusTableFrame
    │       ├── [Rates] → RateTableFrame
    │       └── [Room Reservations] → RoomXReservationTableFrame
    └── [Reports] → ReportsFrame (JFrame)
            ├── [Client Reservations] → ClientReservationsReportTableFrame
            ├── [Payment Methods] → PaymentReportTableFrame
            └── [Room Statuses] → RoomStatusReportTableFrame
```

## Screen Types

### 1. List Screen (every domain entity)
```
┌─ EntityTableFrame (JFrame) ────────────────┐
│  ┌─ EntityTablePanel (JPanel) ───────────┐ │
│  │  ┌─ JScrollPane ──────────────────┐   │ │
│  │  │  JTable (EntityTableModel<T>)  │   │ │
│  │  │  [Single selection mode]       │   │ │
│  │  └────────────────────────────────┘   │ │
│  └───────────────────────────────────────┘ │
│  ┌─ TableBtnPanel (JPanel) ──────────────┐ │
│  │  [Add]  [Remove]                      │ │
│  └───────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 2. Add/Edit Modal (every domain entity)
```
┌─ AddEntityFrame (JDialog, modal=true) ─────┐
│  ┌─ FormPanel (JPanel, GridLayout) ──────┐ │
│  │  Label: Field1    [JTextField]        │ │
│  │  Label: Field2    [JTextField]        │ │
│  │  Label: Ref       [JComboBox<Entity>] │ │
│  │  Label: Date      [JDateChooser]      │ │
│  └───────────────────────────────────────┘ │
│  ┌─ FormBtnPanel (JPanel) ───────────────┐ │
│  │  [Save (Add)]  [Cancel]              │ │
│  └───────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 3. Report Screen (3 reports)
```
┌─ ReportTableFrame (JFrame) ────────────────┐
│  ┌─ ReportTablePanel (JPanel) ───────────┐ │
│  │  JTable (ReportModel)                 │ │
│  │  [Read-only, no buttons]              │ │
│  └───────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

## Shared Base Classes

### AbstractFrameController
Base for all 15+ controllers. Provides:
- `prepareAndOpenFrame()` — abstract template method
- `registerAction(JButton, ActionListener)` — button event binding utility

### DefaultTableModel<T>
Generic table model. Provides:
- `entities: List<T>` — data backing
- `addEntity(T)`, `addEntities(List<T>)`, `getEntityByRow(int)`, `removeRow(int)`, `clear()`
- Abstract: `getColumnLabels(): String[]`, `getValueAt(int, int): Object`

### DefaultAbstractComboBoxModel<T>
Generic dropdown model. Provides:
- Type-safe `getSelectedItem(): T`
- `addElements(List<T>)`, `clear()`

## Form Fields per Entity

| Entity | Text Fields | ComboBoxes | Date Pickers | Total Fields |
|--------|-------------|-----------|--------------|-------------|
| Address | 5 (street, houseNumber, flatNumber, city, postalCode) | 0 | 0 | 5 |
| Client | 5 (name, surname, pesel, phoneNumber, email) | 1 (address) | 0 | 6 |
| PaymentMethod | 1 (name) | 0 | 0 | 1 |
| Payment | 1 (value) | 1 (paymentMethod) | 1 (dateOfPayment) | 3 |
| RoomStatus | 2 (status, statusDescription) | 0 | 0 | 2 |
| RoomType | 2 (description, multiplier) | 0 | 0 | 2 |
| Room | 2 (numberOfPeople, description) | 1 (roomStatus) | 0 | 3 |
| Rate | 1 (defaultRate) | 2 (room, roomType) | 0 | 3 |
| ReservationStatus | 1 (status) | 0 | 0 | 1 |
| Reservation | 1 (amount) | 3 (status, payment, client) | 2 (fromDate, toDate) | 6 |
| RoomXReservation | 1 (roomPrice) | 2 (room, reservation) | 0 | 3 |

## CRUD Data Flow

### Create (Add)
```
[Add] button clicked
→ Controller.showAddModal()
→ Load all ComboBox data (service.findAll() per dropdown)
→ AddFrame.setVisible(true) — modal blocks parent
→ User fills form
→ [Save] clicked
→ FormPanel.getEntityFromForm() — constructs JPA entity from field values
→ Validator.validate(entity) → Optional<ValidationError>
   ├─ Valid: service.save(entity) → tableModel.addEntity(entity) → close modal
   └─ Invalid: Notifications.showFormValidationAlert(message)
```

### Delete (Remove)
```
[Remove] clicked
→ Get selected row index from JTable
   ├─ No selection: JOptionPane.showMessageDialog("Select a row first")
   └─ Has selection:
      → tableModel.getEntityByRow(index)
      → service.remove(entity)
      → tableModel.removeRow(index)
```

### Read (List)
```
Controller.prepareAndOpenFrame()
→ service.findAll() → tableModel.addEntities(list)
→ frame.setVisible(true)
```

## Validation Display
- All validation errors shown via `JOptionPane.showMessageDialog()` — modal info dialog
- Single error message string (not field-by-field)
- Delete errors shown via separate error dialog

## Internationalization
- `ConstMessagesEN` — English labels, titles, messages, validation messages
- `ConstMessagesPL` — Polish equivalents (parallel structure)
- Constants organized as nested static classes: `DialogTitles`, `Messages`, `Labels`, `ValidationMessages`

## Report Columns

| Report | Columns |
|--------|---------|
| Client Reservations | Client Name, Email, Reservation Count (filtered: ≥3) |
| Payment Methods | Payment Method Name, Usage Count |
| Room Statuses | Room Status, Room Count |
