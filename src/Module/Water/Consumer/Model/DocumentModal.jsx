import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  FlatList,
  Alert,
} from 'react-native';
import Modal from '../../../../Components/ActivityModal';
import { WebView } from 'react-native-webview';
import RNBlobUtil from 'react-native-blob-util';
import PrintButton from '../../../../Components/PrintButton';
import Toast from 'react-native-toast-message';
import { showToast } from '../../../../utils/toast';
import { toastConfig } from '../../../../utils/toastConfig';
import { sharedStyles } from './sharedStyles';
import { CopyableTouchableOpacity } from '../../../../Components/CopyableControl';

const { width, height } = Dimensions.get('window');

const downloadPDF = async url => {
  try {
    const { fs } = RNBlobUtil;
    const dir = fs.dirs.DownloadDir; // Downloads folder
    const path = `${dir}/document_${Date.now()}.pdf`;

    const res = await RNBlobUtil.config({
      fileCache: true,
      addAndroidDownloads: {
        useDownloadManager: true,
        notification: true,
        path: path,
        description: 'Downloading PDF...',
      },
    }).fetch('GET', url);

    showToast('success', '📄 Success', 'PDF Downloaded Successfully!');
    console.log('PDF saved to:', res.path());
  } catch (err) {
    console.error('Download error:', err);
    Alert.alert('Error', 'Download failed!');
  }
};

export const DocumentModal = ({ visible, onClose, documents }) => {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const openPreview = index => {
    setCurrentIndex(index);
    setPreviewVisible(true);
  };

  const renderPreviewItem = ({ item }) => {
    const isPDF = item.docPath?.toLowerCase().endsWith('.pdf');

    return (
      <View
        style={{
          width,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {isPDF ? (
          <View style={{ alignItems: 'center' }}>
            {/* PDF Preview via Google Docs viewer */}
            <WebView
              source={{
                uri: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
                  item.docPath,
                )}`,
              }}
              style={{
                width: width * 0.95,
                height: height * 0.75,
                borderRadius: 10,
                backgroundColor: 'white',
              }}
            />

            {/* Download Button */}
            <CopyableTouchableOpacity
              style={sharedStyles.downloadBtn}
              onPress={() => downloadPDF(item.docPath)}
            >
              <Text style={sharedStyles.downloadText}>Download PDF</Text>
            </CopyableTouchableOpacity>
            <View style={{ padding: 20 }}>
              <Text selectable style={{}}>Documents</Text>
              <PrintButton fileUrl={item.docPath} title="Print" />
            </View>
          </View>
        ) : (
          <Image
            source={{ uri: item.docPath }}
            style={sharedStyles.previewImage}
            resizeMode="contain"
          />
        )}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      presentationStyle="overFullScreen"
    >
      <View style={sharedStyles.overlay}>
        {/* Document List Modal */}
        <View style={sharedStyles.modalContent}>
          <ScrollView>
            <CopyableTouchableOpacity style={sharedStyles.closeBtn} onPress={onClose}>
              <Text style={sharedStyles.closeText}>Close</Text>
            </CopyableTouchableOpacity>

            <Text selectable style={sharedStyles.mainTitle}>Uploaded Documents</Text>

            <View style={sharedStyles.sectionContainer}>
              {documents?.length > 0 ? (
                documents.map((doc, index) => (
                  <View key={index} style={sharedStyles.documentItem}>
                    <View style={{ flex: 1 }}>
                      <Text selectable style={sharedStyles.documentName}>
                        {doc.docName} ({doc.ownerName || 'N/A'})
                      </Text>
                      <Text selectable style={sharedStyles.documentDate}>
                        Uploaded By: {doc.uploadedBy || 'N/A'}
                      </Text>
                      <Text selectable style={sharedStyles.documentDate}>
                        Owner: {doc.ownerName || 'N/A'}
                      </Text>
                      <Text selectable style={sharedStyles.documentDate}>
                        Uploaded At: {doc.createdAt?.split('T')[0] || 'N/A'}
                      </Text>
                      {doc.verifiedAt && (
                        <Text selectable style={sharedStyles.documentDate}>
                          Verified At: {doc.verifiedAt}
                        </Text>
                      )}
                    </View>

                    <View style={{ alignItems: 'flex-end' }}>
                      <Text selectable
                        style={[
                          sharedStyles.documentStatus,
                          {
                            color:
                              doc.verifiedStatus === 1
                                ? 'green'
                                : doc.verifiedStatus === 2
                                ? 'red'
                                : 'orange',
                          },
                        ]}
                      >
                        {doc.verifiedStatus === 1
                          ? 'Verified'
                          : doc.verifiedStatus === 2
                          ? 'Rejected'
                          : 'Pending'}
                      </Text>

                      {/* View Button */}
                      <CopyableTouchableOpacity
                        style={sharedStyles.viewBtn}
                        onPress={() => openPreview(index)}
                      >
                        <Text style={sharedStyles.viewBtnText}>View</Text>
                      </CopyableTouchableOpacity>
                    </View>
                  </View>
                ))
              ) : (
                <Text selectable style={{ textAlign: 'center', color: '#666' }}>
                  No Documents Uploaded
                </Text>
              )}
            </View>
          </ScrollView>
        </View>

        {/* Preview Modal */}
        <Modal
          visible={previewVisible}
          transparent
          animationType="fade"
          presentationStyle="overFullScreen"
        >
          <View style={sharedStyles.previewOverlay}>
            <CopyableTouchableOpacity
              style={sharedStyles.previewCloseBtn}
              onPress={() => setPreviewVisible(false)}
            >
              <Text style={sharedStyles.closeText}>Close</Text>
            </CopyableTouchableOpacity>

            <FlatList
              ref={flatListRef}
              data={documents}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              initialScrollIndex={currentIndex}
              keyExtractor={(item, index) => index.toString()}
              renderItem={renderPreviewItem}
              getItemLayout={(data, index) => ({
                length: width,
                offset: width * index,
                index,
              })}
              onScrollToIndexFailed={info => {
                setTimeout(() => {
                  flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                  });
                }, 300);
              }}
            />
            {/* Toast inside modal to ensure it appears above modal content */}
            <Toast config={toastConfig} position="top" topOffset={60} />
          </View>
        </Modal>
      </View>
    </Modal>
  );
};

export default DocumentModal;
