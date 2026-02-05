<?php
// Prevent any PHP errors from outputting HTML and breaking JSON
error_reporting(0);
ini_set('display_errors', 0);

header('Content-Type: application/json; charset=utf-8');

// Only process POST requests
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Get the form fields and remove whitespace
    $name = strip_tags(trim($_POST["name"] ?? ''));
    $name = str_replace(array("\r","\n"),array(" "," "),$name);
    $email = filter_var(trim($_POST["email"] ?? ''), FILTER_SANITIZE_EMAIL);
    $message = trim($_POST["message"] ?? '');

    // Check that data was sent to the mailer
    if ( empty($name) OR empty($message) OR !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Please complete the form properly."]);
        exit;
    }

    // Set the recipient email address.
    $recipient = "pathanakbar026@gmail.com";

    // Set the email subject.
    $subject = "New Contact from Tech Heaven: $name";

    // Build the email content.
    $email_content = "Name: $name\n";
    $email_content .= "Email: $email\n\n";
    $email_content .= "Message:\n$message\n";

    // Build the email headers.
    $email_headers = "From: Tech Heaven Contact <noreply@techheaven.com>\r\n";
    $email_headers .= "Reply-To: $name <$email>\r\n";

    // Send the email.
    // Use @ to suppress warnings from XAMPP if sendmail is not configured
    if (@mail($recipient, $subject, $email_content, $email_headers)) {
        http_response_code(200);
        echo json_encode(["status" => "success", "message" => "Thank You! Your message has been sent."]);
    } else {
        // Mail failed (common on XAMPP/Localhost without SMTP)
        http_response_code(500);
        echo json_encode([
            "status" => "error", 
            "message" => "Message failed to send. (Note: On Localhost XAMPP, email sending requires SMTP configuration in php.ini)"
        ]);
    }

} else {
    // Not a POST request
    http_response_code(403);
    echo json_encode(["status" => "error", "message" => "Invalid request."]);
}
?>
