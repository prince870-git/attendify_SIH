// Mock file upload integration
export const UploadFile = async ({ file }) => {
  // Simulate file upload
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockUrl = `https://example.com/uploads/${file.name}`;
      resolve({ file_url: mockUrl });
    }, 1000);
  });
};
