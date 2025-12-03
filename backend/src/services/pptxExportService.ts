import PptxGenJS from "pptxgenjs";
import AWS from "aws-sdk";
import fs from "fs";

export default class PPTXExportService {
  s3: AWS.S3;

  constructor() {
    this.s3 = new AWS.S3({
      endpoint: process.env.S3_ENDPOINT,
      accessKeyId: process.env.S3_ACCESS_KEY,
      secretAccessKey: process.env.S3_SECRET_KEY,
      s3ForcePathStyle: true,
      signatureVersion: "v4",
    });
  }

  /** ---------------------------------------------------
   * Generate PPTX from presentation JSON
   * --------------------------------------------------- */
  async generatePptx(pres: any): Promise<string> {
    const pptx = new PptxGenJS();

    pres.slides.forEach((slide: any) => {
      const s = pptx.addSlide();

      // Title
      s.addText(slide.title, {
        x: 0.5,
        y: 0.3,
        fontSize: 28,
        bold: true,
        color: "000000",
      });

      // Bullets
      if (slide.bullets?.length) {
        s.addText(slide.bullets.map((b: string) => `• ${b}`).join("\n"), {
          x: 0.5,
          y: 1.2,
          fontSize: 18,
          color: "444444",
        });
      }

      // Image (if exists)
      if (slide.imageUrl) {
        s.addImage({
          path: slide.imageUrl,
          x: 6.0,
          y: 1.2,
          w: 3.5,
          h: 3.5,
        });
      }
    });

    const filePath = `/tmp/${pres._id}.pptx`;
    await pptx.writeFile({ fileName: filePath });

    return filePath;
  }

  /** ---------------------------------------------------
   * Upload PPTX file to S3 (MinIO)
   * --------------------------------------------------- */
  async uploadToS3(filePath: string, key: string) {
    const data = fs.readFileSync(filePath);

    await this.s3
      .putObject({
        Bucket: process.env.S3_BUCKET!,
        Key: key,
        Body: data,
        ACL: "public-read",
      })
      .promise();

    // return `${process.env.S3_ENDPOINT}/${process.env.S3_BUCKET}/${key}`;
    return `http://localhost:9001/${process.env.S3_BUCKET}/${key}`;
  }
}
