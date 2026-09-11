# Task List

- [x] Update `Admin` model to include `Cashier` role.
- [x] Update `Payment` model to include `paymentMode` (`Razorpay`, `Cash`) and allow `razorpayOrderId` to be nullable.
- [x] Update `Registration` model to allow nullable `mobileNumber` and file URLs.
- [x] Create `PUT /api/admin/registrations/:id/pay-cash` endpoint for manual cash collection.
- [x] Create `POST /api/admin/registrations/cash` endpoint for new cash registrations.
- [x] Modify `AdminDashboard.jsx` UI to implement RBAC and add "New Cash Registration" tab for Cashiers.
- [x] Modify `RegistrationPage.jsx` to accept `isCashier` prop and bypass OTP/mobile validation for Cashier.
- [x] Add a `Collect Cash` button in the `AdminDashboard.jsx` Registrations tab for Pending registrations.jsx` UI to hide tabs if `role === 'Cashier'`. Only show Registrations and Transactions.
- [x] Add a `Collect Cash` button in the `AdminDashboard.jsx` Registrations tab for `Pending Approval` registrations.
- [x] Add a "New Cash Registration" functionality for the Cashier to bypass Razorpay.
- [x] Run sync script to update DB schema.
- [x] Push to server.
