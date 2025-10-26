
import React, { useState, useRef, useCallback } from 'react';

// Make TypeScript aware of the globally included pdf-lib library
declare const PDFLib: any;

// --- SVG Icons ---
const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);

const PrintIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
  </svg>
);

const SliceIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879a5 5 0 007.07 7.072L19 19M5 5l2.879 2.879a5 5 0 00-7.07 7.072L5 5z" />
    </svg>
);

const RestartIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 4l1.5 1.5A9 9 0 0120.5 10M20 20l-1.5-1.5A9 9 0 003.5 14" />
  </svg>
);

const MergeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const PdfIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l4.879-4.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242z" />
    </svg>
);

const DragHandleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path d="M5 3a1 1 0 000 2h10a1 1 0 100-2H5zm0 4a1 1 0 000 2h10a1 1 0 100-2H5zm0 4a1 1 0 000 2h10a1 1 0 100-2H5zm0 4a1 1 0 000 2h10a1 1 0 100-2H5z" />
    </svg>
);

const Spinner: React.FC<{ message?: string }> = ({ message = "Processing, please wait..."}) => (
    <div className="flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-blue-400"></div>
        <p className="text-slate-300 text-lg">{message}</p>
    </div>
);


const AppHeader: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
    <header className="text-center mb-8 border-b border-slate-700 pb-4">
        <h1 className="text-4xl md:text-5xl font-bold text-white">{title}</h1>
        <p className="text-slate-400 mt-2 text-lg">{subtitle}</p>
    </header>
);

// FIX: Moved the `Mode` type alias outside the `App` component to make it accessible to child components.
type Mode = 'selection' | 'slicer' | 'merger';

// --- Main App Component ---
export default function App() {
    const [mode, setMode] = useState<Mode>('selection');

    const goBackToSelection = () => setMode('selection');

    return (
        <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
            <div className="container mx-auto px-4 py-8">
                {mode === 'selection' && <ToolSelectionScreen onSelectMode={setMode} />}
                {mode === 'slicer' && <ImageSlicer onBack={goBackToSelection} />}
                {mode === 'merger' && <PdfMerger onBack={goBackToSelection} />}
            </div>
        </div>
    );
}

// --- Tool Selection Component ---
const ToolSelectionScreen: React.FC<{ onSelectMode: (mode: Mode) => void }> = ({ onSelectMode }) => {
    return (
        <>
            <AppHeader title="Universal Document Tool" subtitle="Choose a tool to get started" />
            <main className="flex flex-col md:flex-row justify-center items-center gap-8 mt-12">
                <ToolCard
                    icon={<SliceIcon className="h-16 w-16" />}
                    title="Image Slicer"
                    description="Split long screenshots into A4 pages for easy printing."
                    onClick={() => onSelectMode('slicer')}
                />
                <ToolCard
                    icon={<MergeIcon className="h-16 w-16" />}
                    title="PDF Merger"
                    description="Combine multiple PDF documents into a single file."
                    onClick={() => onSelectMode('merger')}
                />
            </main>
        </>
    );
};

const ToolCard: React.FC<{ icon: React.ReactNode, title: string, description: string, onClick: () => void }> = ({ icon, title, description, onClick }) => (
    <div
        className="w-full max-w-sm bg-slate-800 rounded-xl p-8 text-center cursor-pointer border-2 border-slate-700 hover:border-blue-500 hover:bg-slate-700 transition-all duration-300 transform hover:-translate-y-2"
        onClick={onClick}
        role="button"
    >
        <div className="text-blue-400 mx-auto">{icon}</div>
        <h2 className="mt-4 text-2xl font-semibold text-white">{title}</h2>
        <p className="mt-2 text-slate-400">{description}</p>
    </div>
);


// --- Image Slicer Component ---
const ImageSlicer: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [slicedImages, setSlicedImages] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [invertColors, setInvertColors] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const A4_ASPECT_RATIO = 210 / 297; // width / height

  const resetState = () => {
    setOriginalImage(null);
    setSlicedImages([]);
    setIsProcessing(false);
    setError(null);
    setZoom(100);
    setInvertColors(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      resetState();
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
      };
      reader.onerror = () => {
        setError('Failed to read the image file.');
      };
      reader.readAsDataURL(file);
    } else {
        setError('Please select a valid image file.');
    }
  };

  const sliceImage = useCallback(() => {
    if (!imageRef.current) return;
    setIsProcessing(true);
    setError(null);

    const img = imageRef.current;
    
    setTimeout(() => {
        try {
            const originalWidth = img.naturalWidth;
            const originalHeight = img.naturalHeight;

            if (originalWidth === 0 || originalHeight === 0) {
                throw new Error("Image has zero dimensions. It might not be loaded correctly.");
            }

            const sourceCropWidth = originalWidth / (zoom / 100);
            const sourceX = (originalWidth - sourceCropWidth) / 2;
            const sourceCropHeight = Math.floor(sourceCropWidth / A4_ASPECT_RATIO);
            const numPages = Math.ceil(originalHeight / sourceCropHeight);
            const pages: string[] = [];
            const canvasWidth = originalWidth;
            const canvasHeight = Math.floor(canvasWidth / A4_ASPECT_RATIO);

            for (let i = 0; i < numPages; i++) {
                const canvas = document.createElement('canvas');
                canvas.width = canvasWidth;
                canvas.height = canvasHeight;
                const ctx = canvas.getContext('2d');
    
                if (!ctx) {
                    throw new Error("Could not get canvas context.");
                }
    
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                if (invertColors) {
                    ctx.filter = 'invert(1)';
                }

                const sourceY = i * sourceCropHeight;
                const sHeight = Math.min(sourceCropHeight, originalHeight - sourceY);

                ctx.drawImage(
                    img,
                    sourceX,
                    sourceY,
                    sourceCropWidth,
                    sHeight,
                    0,
                    0,
                    canvasWidth,
                    canvasWidth * (sHeight / sourceCropWidth)
                );
                pages.push(canvas.toDataURL('image/jpeg', 0.95));
            }
            setSlicedImages(pages);
        } catch (e: any) {
            setError(`An error occurred during slicing: ${e.message}`);
            setSlicedImages([]);
        } finally {
            setIsProcessing(false);
        }
    }, 100);
  }, [zoom, invertColors]);

  const handlePrint = () => {
    if (slicedImages.length === 0) {
        setError("No pages to print. Please slice an image first.");
        return;
    }

    const printContent = slicedImages.map((src, index) => 
        `<img src="${src}" alt="Page ${index + 1}" />`
    ).join('');

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      setError('Failed to open print window. Please disable your pop-up blocker for this site.');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Print Pages</title>
          <style>
            @page { size: A4 portrait; margin: 0; }
            body { margin: 0; }
            img { width: 100%; height: auto; display: block; page-break-after: always; }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        try {
            printWindow.print();
            printWindow.close();
        } catch (e) {
            setError("Printing was cancelled or failed.");
            printWindow.close();
        }
    }, 500);
  };

  const handleUploaderClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
        <button onClick={onBack} className="absolute top-4 left-4 bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg">&larr; Back</button>
        <AppHeader title="A4 Page Slicer" subtitle="Splits long images into A4 pages for easy printing." />
        <main>
            {error && (
                <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            )}
            
            {isProcessing && <Spinner message="Slicing image, please wait..." />}

            {!isProcessing && !originalImage && (
              <div 
                className="w-full max-w-2xl mx-auto bg-slate-800 border-2 border-dashed border-slate-600 rounded-xl p-8 md:p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-slate-700 transition-colors duration-300"
                onClick={handleUploaderClick}
                role="button"
                aria-label="Upload scrolling screenshot"
              >
                <UploadIcon className="mx-auto h-16 w-16 text-slate-500" />
                <h2 className="mt-4 text-2xl font-semibold text-white">Upload Scrolling Screenshot</h2>
                <p className="mt-2 text-slate-400">Click here to select your long image file.</p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                  aria-hidden="true"
                />
              </div>
            )}
            
            {!isProcessing && originalImage && slicedImages.length === 0 && (
              <div className="flex flex-col items-center gap-6">
                <h2 className="text-2xl font-semibold text-center">Image Preview</h2>
                <div className="max-w-md w-full bg-slate-800 p-2 rounded-lg shadow-lg overflow-hidden">
                    <img 
                        ref={imageRef} 
                        src={originalImage} 
                        alt="Original Upload" 
                        className="max-w-none h-auto rounded transition-transform duration-100 ease-linear" 
                        style={{ width: `${zoom}%`, transform: `translateX(-${(1 - (100 / zoom)) * 50}%)` }}
                        onLoad={() => console.log("Original image loaded.")} 
                    />
                </div>
                <div className="w-full max-w-md bg-slate-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-lg font-semibold text-white mb-2">Slicing Options</h3>
                    <p className="text-sm text-slate-400 mb-4">
                        Use the slider to zoom in on the content. This will make the text larger and more readable on the final A4 pages.
                    </p>
                    <label htmlFor="zoom-slider" className="flex items-center gap-4">
                        <span className="text-slate-300">Zoom</span>
                        <input
                            id="zoom-slider"
                            type="range"
                            min="100"
                            max="300"
                            step="1"
                            value={zoom}
                            onChange={(e) => setZoom(Number(e.target.value))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="text-white font-mono bg-slate-700 rounded px-2 py-1 text-sm w-20 text-center">{zoom}%</span>
                    </label>
                    <div className="mt-6 pt-4 border-t border-slate-700">
                      <label htmlFor="invert-colors-toggle" className="flex items-center justify-between cursor-pointer">
                          <div className="flex flex-col">
                              <span className="text-slate-300 font-semibold">Invert Colors</span>
                              <span className="text-xs text-slate-500">For dark mode screenshots to save ink.</span>
                          </div>
                          <div className="relative inline-flex items-center">
                              <input 
                                  type="checkbox" 
                                  id="invert-colors-toggle" 
                                  className="sr-only peer"
                                  checked={invertColors}
                                  onChange={(e) => setInvertColors(e.target.checked)}
                              />
                              <div className="w-11 h-6 bg-slate-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </div>
                      </label>
                    </div>
                </div>
                <div className="flex gap-4 mt-2">
                    <button onClick={sliceImage} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg">
                        <SliceIcon className="h-5 w-5"/>
                        Slice for A4 Printing
                    </button>
                    <button onClick={resetState} className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg">
                        <RestartIcon className="h-5 w-5"/>
                        Start Over
                    </button>
                </div>
              </div>
            )}
            
            {!isProcessing && slicedImages.length > 0 && (
                 <>
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-semibold">Sliced A4 Pages ({slicedImages.length})</h2>
                        <p className="text-slate-400 mt-2 max-w-2xl mx-auto">
                            Your image has been sliced into A4-proportioned pages. Click "Print Pages" to open the print dialog. Ensure your printer settings are set to 'Portrait' and 'Fit to Printable Area' or 'Scale to Fit' for best results.
                        </p>
                    </div>

                    <div className="pb-28">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {slicedImages.map((pageSrc, index) => (
                                <div key={index} className="bg-white p-2 rounded-sm shadow-2xl shadow-black/30">
                                    <img src={pageSrc} alt={`Page ${index + 1}`} className="w-full h-auto" />
                                    <p className="text-center text-slate-600 font-semibold mt-2">Page {index + 1}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </main>

        {!isProcessing && slicedImages.length > 0 && (
            <div className="fixed bottom-0 left-0 right-0 bg-slate-800/80 backdrop-blur-sm p-4 z-50 flex justify-center gap-4 border-t border-slate-700">
                <button onClick={handlePrint} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg">
                    <PrintIcon className="h-6 w-6"/>
                    Print Pages
                </button>
                <button onClick={resetState} className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg">
                    <RestartIcon className="h-6 w-6"/>
                    Start Over
                </button>
            </div>
        )}
    </>
  );
};

// --- PDF Merger Component ---
const PdfMerger: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [pdfFiles, setPdfFiles] = useState<File[]>([]);
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [mergedPdfUrl, setMergedPdfUrl] = useState<string | null>(null);
    const [addPageNumbers, setAddPageNumbers] = useState<boolean>(true);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const draggedItem = useRef<number | null>(null);
    const draggedOverItem = useRef<number | null>(null);

    const resetState = () => {
        setPdfFiles([]);
        setIsProcessing(false);
        setError(null);
        setAddPageNumbers(true);
        if (mergedPdfUrl) {
            URL.revokeObjectURL(mergedPdfUrl);
        }
        setMergedPdfUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            const nonPdfFiles = files.filter(file => file.type !== 'application/pdf');
            if (nonPdfFiles.length > 0) {
                setError(`Only PDF files are allowed. Please remove ${nonPdfFiles.map(f => f.name).join(', ')}.`);
                return;
            }
            setPdfFiles(prevFiles => [...prevFiles, ...files]);
            setError(null);
        }
    };

    const handleRemovePdf = (index: number) => {
        setPdfFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    };
    
    const handleDragSort = () => {
        if (draggedItem.current === null || draggedOverItem.current === null) return;
        const filesCopy = [...pdfFiles];
        const draggedItemContent = filesCopy.splice(draggedItem.current, 1)[0];
        filesCopy.splice(draggedOverItem.current, 0, draggedItemContent);
        draggedItem.current = null;
        draggedOverItem.current = null;
        setPdfFiles(filesCopy);
    };

    const handleMergePdfs = async () => {
        if (pdfFiles.length < 2) {
            setError("Please select at least two PDF files to merge.");
            return;
        }
        setIsProcessing(true);
        setError(null);

        try {
            const { PDFDocument, rgb, StandardFonts } = PDFLib;
            const mergedPdf = await PDFDocument.create();

            for (const file of pdfFiles) {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await PDFDocument.load(arrayBuffer);
                const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                copiedPages.forEach((page) => mergedPdf.addPage(page));
            }

            if (addPageNumbers) {
                const pages = mergedPdf.getPages();
                const totalPages = pages.length;
                const font = await mergedPdf.embedFont(StandardFonts.Helvetica);
                const textSize = 12;
                const textColor = rgb(0.2, 0.2, 0.2); // Dark Gray

                for (let i = 0; i < totalPages; i++) {
                    const page = pages[i];
                    const { width, height } = page.getSize();
                    const pageNumText = `${i + 1} / ${totalPages}`;
                    const textWidth = font.widthOfTextAtSize(pageNumText, textSize);
                    
                    page.drawText(pageNumText, {
                        x: (width - textWidth) / 2,
                        y: 20, // 20 units from the bottom
                        size: textSize,
                        font: font,
                        color: textColor,
                    });
                }
            }

            const mergedPdfBytes = await mergedPdf.save();
            const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
            if (mergedPdfUrl) {
                URL.revokeObjectURL(mergedPdfUrl);
            }
            setMergedPdfUrl(URL.createObjectURL(blob));

        } catch (e: any) {
            setError(`Failed to merge PDFs: ${e.message}`);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <>
            <button onClick={onBack} className="absolute top-4 left-4 bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg">&larr; Back</button>
            <AppHeader title="PDF Merger" subtitle="Combine multiple PDFs into one document" />
            <main className="max-w-3xl mx-auto">
                {error && (
                    <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative mb-6" role="alert">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}

                {isProcessing && <Spinner message="Merging PDFs, please wait..." />}

                {!isProcessing && !mergedPdfUrl && (
                    <>
                        {pdfFiles.length === 0 ? (
                             <div 
                                className="w-full mx-auto bg-slate-800 border-2 border-dashed border-slate-600 rounded-xl p-8 md:p-12 text-center cursor-pointer hover:border-blue-500 hover:bg-slate-700 transition-colors duration-300"
                                onClick={() => fileInputRef.current?.click()}
                              >
                                <MergeIcon className="mx-auto h-16 w-16 text-slate-500" />
                                <h2 className="mt-4 text-2xl font-semibold text-white">Select PDF files</h2>
                                <p className="mt-2 text-slate-400">Click here to choose multiple PDFs to merge.</p>
                             </div>
                        ) : (
                            <div className="space-y-4">
                                <p className="text-slate-400">Drag and drop files to change the merge order.</p>
                                {pdfFiles.map((file, index) => (
                                    <div 
                                        key={index}
                                        className="flex items-center bg-slate-800 p-3 rounded-lg shadow-md border border-slate-700"
                                        draggable
                                        onDragStart={() => (draggedItem.current = index)}
                                        onDragEnter={() => (draggedOverItem.current = index)}
                                        onDragEnd={handleDragSort}
                                        onDragOver={(e) => e.preventDefault()}
                                    >
                                        <DragHandleIcon className="w-5 h-5 text-slate-500 cursor-grab mr-4" />
                                        <PdfIcon className="w-6 h-6 text-red-400 mr-4" />
                                        <span className="flex-grow text-slate-300 truncate">{file.name}</span>
                                        <button onClick={() => handleRemovePdf(index)} className="ml-4 text-slate-400 hover:text-white">&times;</button>
                                    </div>
                                ))}
                                <div className="flex justify-center pt-4">
                                    <button onClick={() => fileInputRef.current?.click()} className="text-blue-400 hover:text-blue-300 font-semibold">
                                        + Add more files
                                    </button>
                                </div>
                            </div>
                        )}
                         <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="application/pdf"
                            className="hidden"
                            multiple
                        />

                        {pdfFiles.length > 1 && (
                            <div className="mt-8 pt-6 border-t border-slate-700 flex flex-col items-center gap-4">
                                <div className="w-full max-w-md bg-slate-800 p-4 rounded-lg shadow-md border border-slate-700">
                                    <label htmlFor="page-numbers-toggle" className="flex items-center justify-between cursor-pointer">
                                        <div className="flex flex-col">
                                            <span className="text-slate-300 font-semibold">Add Page Numbers</span>
                                            <span className="text-xs text-slate-500">Adds "X / Y" to the bottom of each page.</span>
                                        </div>
                                        <div className="relative inline-flex items-center">
                                            <input 
                                                type="checkbox" 
                                                id="page-numbers-toggle" 
                                                className="sr-only peer"
                                                checked={addPageNumbers}
                                                onChange={(e) => setAddPageNumbers(e.target.checked)}
                                            />
                                            <div className="w-11 h-6 bg-slate-600 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-4 mt-8 justify-center">
                            <button 
                                onClick={handleMergePdfs} 
                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg disabled:bg-slate-600 disabled:cursor-not-allowed"
                                disabled={pdfFiles.length < 2}
                            >
                                <MergeIcon className="h-5 w-5"/>
                                Merge PDFs ({pdfFiles.length})
                            </button>
                            <button onClick={resetState} className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg"
                                disabled={pdfFiles.length === 0}>
                                <RestartIcon className="h-5 w-5"/>
                                Reset
                            </button>
                        </div>
                    </>
                )}

                {!isProcessing && mergedPdfUrl && (
                    <div className="text-center bg-slate-800 p-8 rounded-lg">
                        <h2 className="text-3xl font-semibold text-green-400">Merge Successful!</h2>
                        <p className="text-slate-400 mt-2">Your PDF is ready for download.</p>
                        <div className="flex gap-4 mt-8 justify-center">
                            <a 
                                href={mergedPdfUrl} 
                                download={`merged-${Date.now()}.pdf`}
                                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg"
                            >
                                <UploadIcon className="h-6 w-6 transform rotate-180"/>
                                Download Merged PDF
                            </a>
                            <button onClick={resetState} className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 shadow-lg">
                                <RestartIcon className="h-6 w-6"/>
                                Merge More
                            </button>
                        </div>
                    </div>
                )}

            </main>
        </>
    );
};
