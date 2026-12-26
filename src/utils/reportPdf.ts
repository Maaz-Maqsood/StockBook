import { Platform } from "react-native";
import { File } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

function printHtmlOnWeb(html: string, filename: string) {
  return new Promise<void>((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.title = filename;
    frame.style.position = "fixed";
    frame.style.right = "0";
    frame.style.bottom = "0";
    frame.style.width = "1px";
    frame.style.height = "1px";
    frame.style.border = "0";
    frame.setAttribute("aria-hidden", "true");
    frame.onload = () => {
      const printWindow = frame.contentWindow;
      if (!printWindow) {
        frame.remove();
        reject(new Error("Could not open the report print view."));
        return;
      }
      printWindow.document.title = filename.replace(/\.pdf$/i, "");
      printWindow.addEventListener(
        "afterprint",
        () => {
          frame.remove();
          resolve();
        },
        { once: true },
      );
      try {
        printWindow.focus();
        printWindow.print();
      } catch (error) {
        frame.remove();
        reject(error);
      }
    };
    frame.srcdoc = html;
    document.body.appendChild(frame);
  });
}

export async function exportReportPdf(html: string, filename: string) {
  if (Platform.OS === "web") {
    printHtmlOnWeb(html, filename);
    return;
  }

  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing generated PDF files is not available.");
  }
  const pdf = new File(uri);
  const safeFilename = filename.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_");
  await pdf.move(new File(pdf.parentDirectory, safeFilename), {
    overwrite: true,
  });
  await Sharing.shareAsync(pdf.uri, {
    UTI: ".pdf",
    mimeType: "application/pdf",
    dialogTitle: safeFilename,
  });
}
