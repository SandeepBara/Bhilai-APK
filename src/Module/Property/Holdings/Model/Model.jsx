import React from 'react';

export { PaymentReceiptModal } from '../Models/PaymentReceiptModal';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
  Image,
  Dimensions,
  Linking,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker from '@react-native-community/datetimepicker';
import Colors from '../../../Constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CopyableTouchableOpacity } from '../../../../Components/CopyableControl';
import { uiStyles } from '../../../../style/theme';

const getToken = async () => {
  try {
    const storedToken = await AsyncStorage.getItem('token');
    return storedToken ? JSON.parse(storedToken) : null;
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

export const PayNowModal = ({
  visible,
  onClose,
  paymentTypeData,
  paymentModeData,
  paymentType,
  setPaymentType,
  paymentMode,
  setPaymentMode,
  refNo,
  setRefNo,
  chequeDate,
  setChequeDate,
  showDatePicker,
  setShowDatePicker,
  bankName,
  setBankName,
  branchName,
  setBranchName,
  amount,
  setAmount,
  onProceed,
}) => (
  <Modal
    visible={visible}
    animationType="slide"
    transparent
    onRequestClose={onClose}
  >
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <Text selectable style={styles.modalTitle}>💳 Make Payment</Text>

        <Text selectable style={styles.label}>Payment Type *</Text>
        <Dropdown
          style={styles.dropdown}
          data={paymentTypeData}
          labelField="label"
          valueField="value"
          placeholder="Select Payment Type"
          value={paymentType}
          onChange={item => setPaymentType(item.value)}
        />

        <Text selectable style={styles.label}>Payment Mode *</Text>
        <Dropdown
          style={styles.dropdown}
          data={paymentModeData}
          labelField="label"
          valueField="value"
          placeholder="Select Payment Mode"
          value={paymentMode}
          onChange={item => setPaymentMode(item.value)}
        />

        {paymentMode && paymentMode !== 'Cash' && (
          <>
            <Text selectable style={styles.label}>Cheque/DD/Ref No *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Cheque/DD/Ref No"
              value={refNo}
              onChangeText={setRefNo}
            />

            <Text selectable style={styles.label}>Cheque/DD Date *</Text>
            <CopyableTouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={styles.input}
            >
              <Text>
                {chequeDate
                  ? `${chequeDate.getDate().toString().padStart(2, '0')}/${(
                      chequeDate.getMonth() + 1
                    )
                      .toString()
                      .padStart(2, '0')}/${chequeDate
                      .getFullYear()
                      .toString()
                      .slice(-2)}`
                  : 'Select Cheque/DD Date'}
              </Text>
            </CopyableTouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={chequeDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) setChequeDate(selectedDate);
                }}
              />
            )}

            <Text selectable style={styles.label}>Bank Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Bank Name"
              value={bankName}
              onChangeText={setBankName}
            />

            <Text selectable style={styles.label}>Branch Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Branch Name"
              value={branchName}
              onChangeText={setBranchName}
            />
          </>
        )}

        <Text selectable style={styles.label}>Amount *</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          editable={false}
        />

        <View style={styles.modalButtons}>
          <CopyableTouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={uiStyles.secondaryButtonText}>Cancel</Text>
          </CopyableTouchableOpacity>
          <CopyableTouchableOpacity onPress={onProceed} style={styles.confirmButton}>
            <Text style={uiStyles.primaryButtonText}>Proceed</Text>
          </CopyableTouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

export const ViewDemandModal = ({
  visible,
  onClose,
  demandlist,
  maindata,
  includeSwm,
  loadingDemand,
  onIncludeSwmChange,
  showPayNow,
  onPayNowPress,
}) => (
  <Modal
    visible={visible}
    animationType="slide"
    transparent
    onRequestClose={onClose}
  >
    <ScrollView>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text selectable style={styles.title}>📄 View Demand</Text>

          {demandlist ? (
            <View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingBottom: 20,
                  paddingRight: 10,
                }}
              >
                <View style={styles.table}>
                  <View style={[styles.tableRow, styles.tableHeader]}>
                    <Text selectable style={[styles.tableCell, styles.headerText]}>#</Text>
                    <Text selectable style={[styles.tableCell, styles.headerText]}>
                      Fyear/Qtr
                    </Text>
                    <Text selectable style={[styles.tableCell, styles.headerText]}>
                      Due Date
                    </Text>
                    <Text selectable
                      style={[
                        styles.tableCell,
                        styles.headerText,
                        { minWidth: 700 },
                      ]}
                    >
                      Tax
                    </Text>
                    <Text selectable
                      style={[
                        styles.tableCell,
                        styles.headerText,
                        { minWidth: 700 },
                      ]}
                    >
                      Due
                    </Text>
                    <Text selectable style={[styles.tableCell, styles.headerText]}>
                      Month Deference
                    </Text>
                    <Text selectable style={[styles.tableCell, styles.headerText]}>
                      Penalty
                    </Text>
                    <Text selectable style={[styles.tableCell, styles.headerText]}>
                      Total Due
                    </Text>
                  </View>

                  {/* Sub Header */}
                  <View style={[styles.tableRow, styles.tableSubHeader]}>
                    <Text selectable style={styles.tableCell}></Text>
                    <Text selectable style={styles.tableCell}></Text>
                    <Text selectable style={styles.tableCell}></Text>
                    <Text selectable style={styles.tableCell}>Holding Tax</Text>
                    <Text selectable style={styles.tableCell}>Latrine Tax</Text>
                    <Text selectable style={styles.tableCell}>Water Tax</Text>
                    <Text selectable style={styles.tableCell}>HealthCess Tax</Text>
                    <Text selectable style={styles.tableCell}>EducationCess Tax</Text>
                    <Text selectable style={styles.tableCell}>RWH Tax</Text>
                    <Text selectable style={styles.tableCell}>Total Tax</Text>
                    <Text selectable style={styles.tableCell}>Holding Tax</Text>
                    <Text selectable style={styles.tableCell}>Latrine Tax</Text>
                    <Text selectable style={styles.tableCell}>Water Tax</Text>
                    <Text selectable style={styles.tableCell}>HealthCess Tax</Text>
                    <Text selectable style={styles.tableCell}>EducationCess Tax</Text>
                    <Text selectable style={styles.tableCell}>RWH Tax</Text>
                    <Text selectable style={styles.tableCell}>Total Tax</Text>
                    <Text selectable style={styles.tableCell}></Text>
                    <Text selectable style={styles.tableCell}></Text>
                    <Text selectable style={styles.tableCell}></Text>
                  </View>

                  {demandlist?.map((item, index) => (
                    <View key={index} style={styles.tableRow}>
                      <Text selectable style={styles.tableCell}>{index + 1}</Text>
                      <Text selectable style={styles.tableCell}>{item.fyear || ''}</Text>
                      <Text selectable style={styles.tableCell}>{item.dueDate || ''}</Text>
                      <Text selectable style={styles.tableCell}>
                        {item.holdingTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.latrineTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.waterTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.healthCessTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.educationCessTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>{item.rwhTax || '0'}</Text>
                      <Text selectable style={styles.tableCell}>
                        {item.totalTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.dueHoldingTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.dueLatrineTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.dueWaterTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.dueHealthCessTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.dueEducationCessTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.dueRwhTax || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {(
                          parseFloat(item.dueHoldingTax || 0) +
                          parseFloat(item.dueLatrineTax || 0) +
                          parseFloat(item.dueWaterTax || 0) +
                          parseFloat(item.dueHealthCessTax || 0) +
                          parseFloat(item.dueEducationCessTax || 0) +
                          parseFloat(item.dueRwhTax || 0)
                        ).toFixed(2)}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.monthDiff || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {item.monthlyPenalty || '0'}
                      </Text>
                      <Text selectable style={styles.tableCell}>
                        {(
                          parseFloat(item.dueHoldingTax || 0) +
                          parseFloat(item.dueLatrineTax || 0) +
                          parseFloat(item.dueWaterTax || 0) +
                          parseFloat(item.dueHealthCessTax || 0) +
                          parseFloat(item.dueEducationCessTax || 0) +
                          parseFloat(item.dueRwhTax || 0) +
                          parseFloat(item.monthlyPenalty || 0)
                        ).toFixed(2)}
                      </Text>
                    </View>
                  ))}
                </View>
              </ScrollView>

              <Text selectable style={styles.sectionHeader}>Main Demand</Text>
              <View style={styles.row}>
                <Text selectable style={styles.label}>Include SWM</Text>
                <Switch accessibilityLabel="Include SWM" value={includeSwm}
                  disabled={loadingDemand} onValueChange={onIncludeSwmChange} />
              </View>
              {loadingDemand && <ActivityIndicator accessibilityLabel="Updating payable amount" />}
              {includeSwm && maindata?.swmPayableAmount != null && (
                <View style={styles.row}>
                  <Text selectable style={styles.label}>SWM dues</Text>
                  <Text selectable style={styles.value}>₹ {maindata.swmPayableAmount}</Text>
                </View>
              )}
              <View style={styles.row}>
                <Text selectable style={styles.label}>Current Demand:</Text>
                <Text selectable style={styles.value}>
                  ₹ {maindata?.currentDemandAmount || '0.00'}
                </Text>
              </View>
              <View style={styles.row}>
                <Text selectable style={styles.label}>Arrear Demand:</Text>
                <Text selectable style={styles.value}>
                  ₹ {maindata?.arrearDemandAmount || '0.00'}
                </Text>
              </View>
              <View style={styles.row}>
                <Text selectable style={styles.label}>Form Fee:</Text>
                <Text selectable style={styles.value}>
                  ₹ {maindata?.formFee || '0.00'}
                </Text>
              </View>

              <Text selectable style={styles.sectionHeader}>Penalties</Text>
              <View style={styles.penaltyBox}>
                <Text selectable>
                  Monthly Penalty: ₹ {maindata?.monthlyPenalty || '0.00'}
                </Text>
              </View>
              {/* Other Penalties */}
              {maindata?.otherPenaltyList?.map((penalty, idx) => (
                  <View style={styles.penaltyBox}>
                    <Text selectable>
                      {penalty?.penaltyType}: ₹ {penalty?.penaltyAmt ?? "-"}
                    </Text>
                  </View>
              ))}

              {/* Additional Tax */}
              {Array.isArray(maindata?.additionalTaxList) && maindata.additionalTaxList.length > 0 && (
                <View>
                  <Text selectable style={[styles.sectionHeader, uiStyles.errorText]}>Additional Tax</Text>
                  {maindata.additionalTaxList.map((tax, index) => (
                    <View key={tax.id ?? index} style={[styles.penaltyBox, styles.row]}>
                      <Text selectable style={styles.label}>{tax.taxType}</Text>
                      <Text selectable style={styles.value}>
                        {tax.amount == null ? '—' : `₹ ${tax.amount}`}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <Text selectable style={styles.sectionHeader}>Rebates</Text>
              <View style={styles.rebateBox}>
                <Text selectable>Special Rebate: ₹ {maindata.specialRebate}</Text>
              </View>
              <View style={styles.rebateBox}>
                <Text selectable>JSK Rebate: ₹ {maindata.jskRebate}</Text>
              </View>
              <View style={styles.rebateBox}>
                <Text selectable>Online Rebate: ₹ {maindata.onlineRebate}</Text>
              </View>
              <View style={styles.rebateBox}>
                <Text selectable>First Qtr Rebate: ₹ {maindata.firstQuatreRebate}</Text>
              </View>

              <View style={styles.totalPayableBox}>
                <Text selectable style={styles.totalPayableLabel}>
                  Total Payable Amount:
                </Text>
                <Text selectable style={styles.totalPayableAmount}>
                  ₹ {maindata?.totalPayableAmount ?? maindata?.payableAmount}
                </Text>
              </View>

              {showPayNow && !loadingDemand && Number(maindata?.totalPayableAmount ?? maindata?.payableAmount) > 0 && (
                <CopyableTouchableOpacity
                  style={styles.payNowButton}
                  onPress={onPayNowPress}
                >
                  <Text style={[styles.payNowButtonText, uiStyles.primaryButtonText]}>💳 Pay Now</Text>
                </CopyableTouchableOpacity>
              )}

              <CopyableTouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeButtonText}>Close</Text>
              </CopyableTouchableOpacity>
            </View>
          ) : (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Text selectable style={{ fontSize: 16, color: '#666' }}>
                {loadingDemand ? 'Loading demand data…' : 'Demand data is unavailable.'}
              </Text>
              <CopyableTouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Text style={styles.closeButtonText}>Close</Text>
              </CopyableTouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  </Modal>
);

export const DocumentViewModal = ({
  visible,
  onClose,
  uploadedDocs,
  onDocumentPress,
}) => (
  <Modal
    visible={visible}
    animationType="slide"
    transparent={true}
    onRequestClose={onClose}
  >
    <View style={styles.docModalContainer}>
      <View style={styles.docModalContent}>
        <Text selectable style={styles.docModalTitle}>📑 Document View</Text>

        <View style={styles.docTableHeader}>
          <Text selectable style={styles.docCellHeader}>#</Text>
          <Text selectable style={styles.docCellHeader}>Document Name</Text>
          <Text selectable style={styles.docCellHeader}>File</Text>
          <Text selectable style={styles.docCellHeader}>Status</Text>
        </View>

        <ScrollView>
          {uploadedDocs?.map((doc, index) => (
            <View key={doc.id} style={styles.docTableRow}>
              <Text selectable style={styles.docCell}>{index + 1}</Text>
              <Text selectable style={styles.docCell}>{doc.docName}</Text>
              <CopyableTouchableOpacity onPress={() => onDocumentPress(doc)}>
                <Text style={[styles.docCell, styles.docFileLink]}>
                  View File
                </Text>
              </CopyableTouchableOpacity>
              <Text selectable style={styles.docCell}>
                {doc.verifiedStatus === 1 ? 'Pending' : 'Verified'}
              </Text>
            </View>
          ))}
        </ScrollView>

        <CopyableTouchableOpacity style={styles.docCloseButton} onPress={onClose}>
          <Text style={styles.docCloseButtonText}>Close</Text>
        </CopyableTouchableOpacity>
      </View>
    </View>
  </Modal>
);

export const ImageViewModal = ({
  visible,
  onClose,
  selectedImageUri,
  imageLoading,
  setImageLoading,
}) => (
  <Modal
    visible={visible}
    transparent={true}
    animationType="fade"
    onRequestClose={onClose}
  >
    <View style={styles.fullScreenModalContainer}>
      <CopyableTouchableOpacity style={styles.closeFullScreenButton} onPress={onClose}>
        <Text style={styles.closeFullScreenButtonText}>✖ Close</Text>
      </CopyableTouchableOpacity>

      {imageLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#fff" />
          <Text selectable style={styles.loadingText}>Loading document...</Text>
        </View>
      )}

      <ScrollView
        style={styles.fullScreenScrollView}
        contentContainerStyle={styles.fullScreenScrollContent}
        showsVerticalScrollIndicator={true}
        showsHorizontalScrollIndicator={true}
      >
        {selectedImageUri ? (
          <Image
            source={{ uri: selectedImageUri }}
            style={styles.fullScreenImage}
            resizeMode="contain"
            onLoadStart={() => setImageLoading(true)}
            onLoadEnd={() => setImageLoading(false)}
            onError={() => {
              setImageLoading(false);
              Alert.alert('Error', 'Failed to load the document');
            }}
          />
        ) : (
          <Text selectable style={styles.errorText}>No document selected</Text>
        )}
      </ScrollView>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: Colors.background,
    flex: 1,
  },
  container: {
    backgroundColor: Colors.background,
    flex: 1,
  },
  card: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    padding: 16,
    margin: 12,
    elevation: 4,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: Colors.background,
    backgroundColor: Colors.headignColor,
    padding: 10,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 6,
    borderWidth: 0.5,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 4,
  },
  rowTable: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  labelFixed: {
    ...uiStyles.label,
    marginVertical: 2,
    width: 120,
  },
  value: {
    ...uiStyles.text,
    flex: 1,
  },
  headerRow: {
    backgroundColor: Colors.textSecondary,
  },
  cell: {
    minWidth: 70,
    paddingVertical: 4,
    paddingHorizontal: 6,
    textAlign: 'center',
    fontSize: 10,
    color: '#333',
    borderRightWidth: 0.5,
    borderColor: '#ccc',
  },
  containerdue: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    margin: 12,
    elevation: 4,
    paddingBottom: 20,
  },
  tableRow: {
    flexDirection: 'row',
    padding: 4,
    borderTopWidth: 1,
    borderColor: '#ddd',
    flexWrap: 'nowrap',
  },

  tableHeader: {
    ...uiStyles.tableHeader,
  },

  tableCell: {
    ...uiStyles.tableCell,
    minWidth: 80,
    textAlign: 'center',
    borderRightWidth: 0.5,
    flex: 1,
  },

  headerText: {
    ...uiStyles.tableHeaderText,
  },

  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1d2a7e',
    marginBottom: 10,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 10,
  },
  logoCircle: {
    fontSize: 30,
  },
  corpName: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  receiptType: {
    alignSelf: 'center',
    marginVertical: 5,
    borderWidth: 1,
    paddingHorizontal: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    borderBottomWidth: 1,
    borderColor: '#ccc',
    marginVertical: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    ...uiStyles.label,
    marginVertical: 2,
  },
  bold: {
    fontWeight: 'bold',
  },
  tableWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginTop: 15,
  },
  tableHeaderRow: {
    ...uiStyles.tableHeader,
    flexDirection: 'row',
    padding: 6,
  },
  tableRowModal: {
    flexDirection: 'row',
    padding: 6,
    borderTopWidth: 1,
    borderColor: '#ddd',
  },
  col: {
    flex: 1,
    fontSize: 12,
  },
  footerRow: {
    flexDirection: 'row',
    marginTop: 20,
  },
  qrBox: {
    width: 90,
    height: 90,
    backgroundColor: '#ccc',
    alignSelf: 'center',
  },
  footerText: {
    fontSize: 13,
    marginBottom: 2,
  },
  generatedNote: {
    fontSize: 11,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 15,
  },
  closeButton: {
    marginTop: 20,
    padding: 12,
    backgroundColor: 'blue',
    borderRadius: 8,
    alignItems: 'center',
  },
  docModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  docModalContent: {
    backgroundColor: '#fff',
    width: '95%',
    maxHeight: '85%',
    borderRadius: 10,
    padding: 16,
    elevation: 5,
  },
  docModalTitle: {
    ...uiStyles.title,
    marginBottom: 12,
    textAlign: 'center',
  },
  docTableHeader: {
    ...uiStyles.tableHeader,
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  docTableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  docCellHeader: {
    flex: 1,
    fontWeight: 'bold',
    fontSize: 13,
    color: '#333',
    textAlign: 'center',
  },
  docCell: {
    flex: 1,
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
  },
  docFileLink: {
    color: '#007bff',
    textDecorationLine: 'underline',
  },
  docCloseButton: {
    backgroundColor: '#007bff',
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  docCloseButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  viewButton: {
    ...uiStyles.primaryButton,
    marginHorizontal: 2,
  },
  viewButtonText: {
    ...uiStyles.primaryButtonText,
    backgroundColor: Colors.primary,
    padding: 8,
    borderRadius: 8,
  },
  disabledButton: {
    ...uiStyles.disabledButton,
    backgroundColor: '#ccc',
  },
  disabledButtonText: {
    color: '#888',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 8,
    padding: 15,
    maxHeight: '95%',
    width: '95%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  sectionHeader: {
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 12,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    ...uiStyles.label,
    width: '60%',
  },
  value: {
    ...uiStyles.text,
    fontWeight: 'bold',
  },
  penaltyBox: {
    backgroundColor: '#ffe6e6',
    padding: 10,
    marginBottom: 10,
  },
  rebateBox: {
    backgroundColor: '#e6ffe6',
    padding: 10,
    marginBottom: 10,
  },
  totalPayableBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff3cd',
    padding: 10,
    marginTop: 10,
  },
  totalPayableLabel: {
    fontWeight: 'bold',
  },
  totalPayableAmount: {
    fontWeight: 'bold',
    color: '#d9534f',
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: '#007BFF',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 20,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  table: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 10,
    minWidth: 1200,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  tableHeader: {
    ...uiStyles.tableHeader,
  },
  tableSubHeader: {
    ...uiStyles.tableHeader,
  },
  tableFooter: {
    backgroundColor: 'white',
  },
  payNowButton: {
    ...uiStyles.primaryButton,
    marginTop: 10,
  },
  payNowButtonText: {
    ...uiStyles.primaryButtonText,
    padding: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
  modalTitle: {
    ...uiStyles.title,
    marginBottom: 15,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    ...uiStyles.secondaryButton,
    flex: 1,
    marginRight: 10,
  },
  confirmButton: {
    ...uiStyles.primaryButton,
    flex: 1,
  },
  dropdown: {
    ...uiStyles.input,
    height: 45,
    marginBottom: 10,
  },
  label: {
    ...uiStyles.label,
    marginBottom: 5,
  },
  input: {
    ...uiStyles.input,
    marginBottom: 10,
  },
  fullScreenModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeFullScreenButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1000,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  closeFullScreenButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  fullScreenScrollView: {
    flex: 1,
    width: '100%',
  },
  fullScreenScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  fullScreenImage: {
    width: Dimensions.get('window').width - 40,
    height: Dimensions.get('window').height - 100,
  },
});
