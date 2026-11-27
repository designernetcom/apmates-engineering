<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

header('Content-Type: application/json; charset=UTF-8');

ini_set('display_errors', '0');
ini_set('log_errors', '1');

function sendResponse(
    bool $success,
    string $message,
    int $status = 200,
    string $brochureUrl = ''
): void {
    http_response_code($status);

    echo json_encode([
        'success' => $success,
        'message' => $message,
        'brochure_url' => $brochureUrl
    ]);

    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Invalid request method.', 405);
}

/* =========================================
   PHPMailer Files
========================================= */

$phpMailerPath = __DIR__ . '/PHPMailer/src/';

if (
    !is_file($phpMailerPath . 'Exception.php') ||
    !is_file($phpMailerPath . 'PHPMailer.php') ||
    !is_file($phpMailerPath . 'SMTP.php')
) {
    error_log('Brochure form: PHPMailer files not found.');

    sendResponse(
        false,
        'Email service is temporarily unavailable.',
        500
    );
}

require_once $phpMailerPath . 'Exception.php';
require_once $phpMailerPath . 'PHPMailer.php';
require_once $phpMailerPath . 'SMTP.php';

/* =========================================
   Form Data
========================================= */

function getField(string $name): string
{
    $value = $_POST[$name] ?? '';

    return is_string($value) ? trim($value) : '';
}

$name = getField('full_name');
$phone = getField('phone');
$email = getField('email');
$message = getField('message');
$website = getField('website');

/* Spam Protection */

if ($website !== '') {
    sendResponse(false, 'Invalid form submission.', 400);
}

/* =========================================
   Validation
========================================= */

if ($name === '' || $phone === '' || $email === '') {
    sendResponse(
        false,
        'Please fill in all required fields.',
        422
    );
}

if (strlen($name) > 100) {
    sendResponse(false, 'Please enter a valid name.', 422);
}

if (!preg_match('/^[0-9]{10}$/', $phone)) {
    sendResponse(
        false,
        'Please enter a valid 10-digit mobile number.',
        422
    );
}

if (
    strlen($email) > 150 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL)
) {
    sendResponse(
        false,
        'Please enter a valid email address.',
        422
    );
}

if (strlen($message) > 2000) {
    sendResponse(false, 'Message is too long.', 422);
}

/* =========================================
   Brochure File Configuration
========================================= */

$brochureFile = __DIR__ . '/assets/pdf/brochure.pdf';

$brochureUrl = '/assets/pdf/brochure.pdf';

if (!is_file($brochureFile)) {
    error_log('Brochure form: PDF file not found.');

    sendResponse(
        false,
        'The brochure is temporarily unavailable.',
        500
    );
}

/* =========================================
   SMTP Configuration
========================================= */

$smtpHost = 'mail.apmatesengineering.com';
$smtpUsername = 'info@apmatesengineering.com';
$smtpPassword = getenv('BROCHURE_SMTP_PASSWORD') ?: '';

$ownerEmail = 'apmatesengineering@gmail.com';

if ($smtpPassword === '') {
    error_log('Brochure form: SMTP password not configured.');

    sendResponse(
        false,
        'Email service is temporarily unavailable.',
        500
    );
}

/* Escape HTML Data */

$safeName = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$safePhone = htmlspecialchars($phone, ENT_QUOTES, 'UTF-8');
$safeEmail = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');

$safeMessage = $message !== ''
    ? nl2br(htmlspecialchars($message, ENT_QUOTES, 'UTF-8'))
    : 'Not provided';

date_default_timezone_set('Asia/Kolkata');

$submittedDate = date('d M Y, h:i A');

/* =========================================
   Send Email
========================================= */

$mail = new PHPMailer(true);

try {

    $mail->isSMTP();

    $mail->Host = $smtpHost;
    $mail->SMTPAuth = true;

    $mail->Username = $smtpUsername;
    $mail->Password = $smtpPassword;

    $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    $mail->Port = 465;

    $mail->Timeout = 20;
    $mail->CharSet = 'UTF-8';

    /* Sender */

    $mail->setFrom(
        $smtpUsername,
        'Apmates Engineering Website'
    );

    /* Owner Email */

    $mail->addAddress($ownerEmail);

    /* Optional Additional Recipients */

    // $mail->addCC('sales@apmatesengineering.com');

    /* Reply directly to the customer */

    $mail->addReplyTo($email, $name);

    $mail->isHTML(true);

    $mail->Subject = 'New Brochure Download Enquiry';

    $mail->Body = "
    <div style='
        max-width:600px;
        margin:20px auto;
        font-family:Arial,sans-serif;
        border:1px solid #dddddd;
    '>

        <div style='
            background:#10283e;
            color:#ffffff;
            padding:20px;
        '>
            <h2 style='margin:0;font-size:22px;'>
                Apmates Engineering
            </h2>

            <p style='margin:8px 0 0;'>
                New Brochure Download Enquiry
            </p>
        </div>

        <div style='padding:20px;'>

            <p>
                A new visitor has requested the company brochure.
                Please find the submitted details below.
            </p>

            <table style='
                width:100%;
                border-collapse:collapse;
                font-size:14px;
            ' cellpadding='12' border='1'>

                <tr>
                    <td><strong>Full Name</strong></td>
                    <td>{$safeName}</td>
                </tr>

                <tr>
                    <td><strong>Mobile Number</strong></td>
                    <td>{$safePhone}</td>
                </tr>

                <tr>
                    <td><strong>Email Address</strong></td>
                    <td>{$safeEmail}</td>
                </tr>

                <tr>
                    <td><strong>Message</strong></td>
                    <td>{$safeMessage}</td>
                </tr>

                <tr>
                    <td><strong>Submitted On</strong></td>
                    <td>{$submittedDate}</td>
                </tr>

                <tr>
                    <td><strong>Enquiry Type</strong></td>
                    <td>Brochure Download</td>
                </tr>

            </table>

        </div>

        <div style='
            background:#f4f6f8;
            padding:15px;
            text-align:center;
            font-size:12px;
            color:#64748b;
        '>
            This enquiry was submitted through the
            Apmates Engineering website.
        </div>

    </div>
    ";

    $mail->AltBody =
        "New Brochure Download Enquiry\n\n" .
        "Full Name: $name\n" .
        "Mobile Number: $phone\n" .
        "Email: $email\n" .
        "Message: $message\n" .
        "Submitted On: $submittedDate\n";

    $mail->send();

    sendResponse(
        true,
        'Thank you! Your brochure is ready.',
        200,
        $brochureUrl
    );

} catch (\Throwable $e) {

    error_log(
        'Brochure form SMTP error: ' . $mail->ErrorInfo .
        ' | ' . $e->getMessage()
    );

    sendResponse(
        false,
        'Unable to submit your enquiry. Please try again later.',
        500
    );
}