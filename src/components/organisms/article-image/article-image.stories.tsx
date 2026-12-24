import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArticleImage } from "./article-image";

const meta: Meta<typeof ArticleImage> = {
  title: "Article/Image",
  component: ArticleImage,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A single captioned photo inside an article. Width and height reserve the space before the photo loads.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    src: {
      control: { type: "text" },
      description: "Public path of the photo",
    },
    caption: {
      control: { type: "text" },
      description: "Caption shown under the photo, also used as alt text",
    },
    width: {
      control: { type: "number" },
      description: "Intrinsic width of the photo in pixels",
    },
    height: {
      control: { type: "number" },
      description: "Intrinsic height of the photo in pixels",
    },
    className: {
      control: { type: "text" },
      description: "Additional CSS classes",
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    src: "/lovers/valzuji/valzuji_1.jpg",
    caption: "Batman by Alexandra Wiame",
    width: 1080,
    height: 754,
  },
};
