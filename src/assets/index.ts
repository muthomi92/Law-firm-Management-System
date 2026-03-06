// functions/src/index.ts

const admin = require('firebase-admin');
admin.initializeApp();

exports.createLawyerUser = functions.https.onCall(async (data, context) => {
  if (!context.auth || context.auth.token.role !== 'super_admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only super admin can create lawyers');
  }

  const { email, password, displayName, barNumber, phone } = data;

  const userRecord = await admin.auth().createUser({
    email,
    password,
    displayName,
  });

  await admin.auth().setCustomUserClaims(userRecord.uid, { role: 'lawyer' });

  await admin.firestore().collection('users').doc(userRecord.uid).set({
    uid: userRecord.uid,
    email,
    displayName,
    barNumber,
    phone,
    role: 'lawyer',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { uid: userRecord.uid, message: 'Lawyer created' };
});

exports.deleteUserById = functions.https.onCall(async (data, context) => {
  if (!context.auth || context.auth.token.token.role !== 'super_admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only super admin can delete users');
  }

  const { uid } = data;

  await admin.auth().deleteUser(uid);
  await admin.firestore().collection('users').doc(uid).delete();

  return { message: 'User deleted' };
});