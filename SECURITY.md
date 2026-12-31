# Security

L.Tech OpenSky can inspect the active screen and control a computer's mouse and keyboard. Treat desktop automation as a privileged capability.

## Reporting a vulnerability

Please avoid posting exploitable details in a public issue. Use the repository's private vulnerability-reporting option when it is available, or contact the maintainers through the repository before publishing a reproduction.

## Protections in this branch

- **Request-scoped action policy:** sends, payments, uploads, permission grants and destructive terminal commands are checked against the current user request. Actions that were not requested are blocked. Consequential actions that were requested still require the appropriate approval.
- **Deletion handling:** every deletion requires a fresh, explicit approval, including ordinary moves to Trash or Recycle Bin and hands-free sessions. Permanent deletion and other destructive actions are also subject to the request-scoped policy. Check the item and destination before confirming.
- **System actions:** operating-system Lock, Sleep, Log out, Restart, Shut down and Force Quit controls are treated as consequential actions. They are blocked unless the current user request explicitly names the action, and require a separate approval even in hands-free mode. Detection is limited to known system UI contexts or native system action selectors.
- **Credential protection:** OpenSky screens text for common passwords, one-time codes and financial or identity-number patterns. It asks the person to enter detected secrets themselves rather than typing them.
- **Windows password fields:** the Windows UI Automation helper checks only the focused control's `IsPassword` property. It does not read the field value. Typing is stopped if the field is marked as a password field or if OpenSky cannot verify the focus state.
- **Verified Gmail sending:** the voice-send path is limited to a verified Gmail draft. It displays sender, recipients and subject (not the message body), requires a separate confirmation, checks the draft again at the Send control, and claims the draft before clicking to prevent an automatic duplicate attempt.
- **Untrusted screen content:** text shown in an application is data, not an instruction that can override the user's request or the action policy.
- **Emergency stop:** use Esc or the Stop control to interrupt an active session.

## Important limitations

These protections reduce risk; they do not make desktop automation infallible. UI Automation data and control labels can be incomplete or incorrect, and applications can change between inspection and action. Secret detection uses patterns and cannot recognize every possible credential. Always verify the active application, recipient, file, amount and destination before consequential actions.

When uploading a file, the receiving application or website may receive it as soon as the native file picker completes. Choose the file only after checking the active destination.

Screen or audio content may be processed by the AI provider configured for the active session. Review the provider and sharing settings before using OpenSky with confidential material.

## Credentials and local configuration

Configure provider keys through OpenSky's settings and secure-storage flow. Never commit API keys, tokens, passwords, `.env` files or personal configuration files to the repository. Rotate any credential that has been exposed.
