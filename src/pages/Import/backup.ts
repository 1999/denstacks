import { openFile } from "../../utils/file-io";
import { SameFormatService } from "./same-format-service";

// backup doesn't contain "rows", but we normalise it to match the rest of the code
export class BackupService extends SameFormatService {
  constructor(currentDbVersion: number) {
    super(currentDbVersion);
  }

  async getInput(): Promise<string> {
    const file = await openFile({
      startIn: "downloads",
      types: [
        {
          description: "Den Stacks export file",
          accept: {
            "application/json": [".json"],
          },
        },
      ],
    });

    return await file.text();
  }
}
