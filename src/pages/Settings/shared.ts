export const filePickerOptions: FilePickerOptions = {
  startIn: "downloads",
  types: [
    {
      description: "Den Stacks export file",
      accept: {
        "application/json": [".json"],
      },
    },
  ],
};
