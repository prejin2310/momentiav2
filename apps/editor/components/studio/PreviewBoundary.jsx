"use client";
import { Component } from "react";
import { Button } from "@repo/ui/components";
import { errorMessages } from "@repo/config";
import { studioContent as copy } from "@repo/content";

/** Keep an unexpected template render failure inside the preview, with safe copy. */
export class PreviewBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(previous) {
    if (
      this.state.failed &&
      (previous.content !== this.props.content ||
        previous.appearance !== this.props.appearance ||
        previous.restart !== this.props.restart)
    )
      this.setState({ failed: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="studio-preview-error" role="status">
        <p>{errorMessages.studioPreviewFailed}</p>
        <Button variant="outline" onClick={this.props.onReset}>
          {copy.fields.resetInvitation}
        </Button>
      </div>
    );
  }
}
