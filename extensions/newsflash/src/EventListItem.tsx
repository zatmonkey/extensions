import { Action, ActionPanel, Color, Icon, List, Toast, open, showToast } from "@raycast/api";
import { NewsEvent, confidenceLabel, eventLink, getEventDetail } from "./newsflash";

async function openFirstArticle(event: NewsEvent) {
  const toast = await showToast({ style: Toast.Style.Animated, title: "Fetching article…" });
  try {
    const detail = await getEventDetail(event.id);
    const article = detail.articles[0];
    if (!article) {
      toast.style = Toast.Style.Failure;
      toast.title = "No articles found for this event";
      return;
    }
    await toast.hide();
    await open(article.url);
  } catch (error) {
    toast.style = Toast.Style.Failure;
    toast.title = "Could not fetch article";
    toast.message = error instanceof Error ? error.message : String(error);
  }
}

function detailMarkdown(event: NewsEvent): string {
  const lines = [`## ${event.canonical_title}`];
  if (event.summary) lines.push("", event.summary);
  return lines.join("\n");
}

export function EventListItem({ event }: { event: NewsEvent }) {
  return (
    <List.Item
      title={event.canonical_title}
      accessories={[
        { tag: { value: `✔ ${event.corroboration}`, color: event.corroboration >= 3 ? Color.Green : Color.Yellow } },
        { tag: event.category },
      ]}
      detail={
        <List.Item.Detail
          markdown={detailMarkdown(event)}
          metadata={
            <List.Item.Detail.Metadata>
              <List.Item.Detail.Metadata.Label title="Category" text={event.category} />
              <List.Item.Detail.Metadata.Label
                title="Corroboration"
                text={`${event.corroboration} source${event.corroboration === 1 ? "" : "s"}`}
              />
              <List.Item.Detail.Metadata.Label title="Confidence" text={confidenceLabel(event.confidence)} />
              <List.Item.Detail.Metadata.Label title="Last Seen" text={new Date(event.last_seen_at).toLocaleString()} />
              <List.Item.Detail.Metadata.Separator />
              <List.Item.Detail.Metadata.TagList title="Sources">
                {event.sources.map((source) => (
                  <List.Item.Detail.Metadata.TagList.Item key={source} text={source} />
                ))}
              </List.Item.Detail.Metadata.TagList>
            </List.Item.Detail.Metadata>
          }
        />
      }
      actions={
        <ActionPanel>
          <Action icon={Icon.Globe} title="Open First Article" onAction={() => openFirstArticle(event)} />
          <Action.CopyToClipboard title="Copy Event Link" content={eventLink(event.id)} />
        </ActionPanel>
      }
    />
  );
}
