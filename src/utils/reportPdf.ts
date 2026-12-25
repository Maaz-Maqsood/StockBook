import { Platform } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

function printHtmlOnWeb(html: string, title: string) {
  return new Promise<void>((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.title = title;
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

export async function exportReportPdf(html: string, dialogTitle: string) {
  if (Platform.OS === "web") {
    printHtmlOnWeb(html, dialogTitle);
    return;
  }

  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing generated PDF files is not available.");
  }
  await Sharing.shareAsync(uri, {
    UTI: ".pdf",
    mimeType: "application/pdf",
    dialogTitle,
  });
}
