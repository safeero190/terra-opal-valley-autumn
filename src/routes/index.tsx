import { createFileRoute } from "@tanstack/react-router";
import { Studio } from "@/components/analytics/studio";

export const Route = createFileRoute("/")({ component: Studio });
